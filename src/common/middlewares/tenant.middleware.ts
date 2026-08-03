import { Request, Response, NextFunction } from 'express';
import { Business } from '../../models/business.model';
import { NotFoundError, ForbiddenError, UnauthorizedError } from '../errors/app.error';

export const isBusinessOwner = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError('User authentication required');
    }

    const businessId = (req.params.businessId || req.params.id) as string;

    if (!businessId) {
      throw new NotFoundError('Business ID is required in route parameters');
    }

    const business = await Business.findById(businessId);

    if (!business) {
      throw new NotFoundError('Business workspace not found');
    }

    if (business.userId.toString() !== req.user.id.toString()) {
      throw new ForbiddenError('You do not have permission to access this business workspace');
    }

    req.business = business;
    next();
  } catch (error) {
    next(error);
  }
};
