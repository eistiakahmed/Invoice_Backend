import { User, RefreshToken } from '../../models/user.model';
import { RegisterDto, LoginDto } from './auth.schema';
import { ConflictError, UnauthorizedError } from '../../common/errors/app.error';
import { TokenUtil } from '../../common/utils/token.util';

export class AuthService {
  static async register(dto: RegisterDto) {
    const existingUser = await User.findOne({ email: dto.email.toLowerCase() });

    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const passwordHash = await TokenUtil.hashPassword(dto.password);

    const user = await User.create({
      email: dto.email.toLowerCase(),
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });

    return user.toJSON();
  }

  static async login(dto: LoginDto) {
    const user = await User.findOne({ email: dto.email.toLowerCase() });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await TokenUtil.comparePassword(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const payload = { id: user.id, email: user.email };
    const accessToken = TokenUtil.generateAccessToken(payload);
    const refreshToken = TokenUtil.generateRefreshToken(payload);

    // Save hashed refresh token to DB (7 days expiration)
    const tokenHash = TokenUtil.hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await RefreshToken.create({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      accessToken,
      refreshToken,
    };
  }

  static async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedError('Refresh token is required');
    }

    let payload;
    try {
      payload = TokenUtil.verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const tokenHash = TokenUtil.hashToken(refreshToken);
    const storedToken = await RefreshToken.findOne({ tokenHash });

    if (!storedToken || storedToken.isRevoked || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token has expired or been revoked');
    }

    // Revoke old refresh token (Token rotation strategy)
    storedToken.isRevoked = true;
    await storedToken.save();

    // Issue new pair
    const newPayload = { id: payload.id, email: payload.email };
    const newAccessToken = TokenUtil.generateAccessToken(newPayload);
    const newRefreshToken = TokenUtil.generateRefreshToken(newPayload);

    const newTokenHash = TokenUtil.hashToken(newRefreshToken);
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + 7);

    await RefreshToken.create({
      userId: payload.id,
      tokenHash: newTokenHash,
      expiresAt: newExpiresAt,
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  static async logout(refreshToken: string) {
    if (!refreshToken) return;
    const tokenHash = TokenUtil.hashToken(refreshToken);
    await RefreshToken.updateMany({ tokenHash }, { isRevoked: true });
  }
}

