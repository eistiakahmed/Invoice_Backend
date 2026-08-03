import { Client } from '../../models/client.model';
import { Invoice } from '../../models/invoice.model';
import { CreateClientDto, UpdateClientDto, ClientQueryDto } from './client.schema';
import { NotFoundError, ConflictError } from '../../common/errors/app.error';

export class ClientService {
  static async createClient(businessId: string, dto: CreateClientDto) {
    const existing = await Client.findOne({
      businessId,
      email: dto.email.toLowerCase().trim(),
      isDeleted: false,
    });

    if (existing) {
      throw new ConflictError(`A client with email "${dto.email}" already exists in this workspace.`);
    }

    const client = await Client.create({
      businessId,
      name: dto.name,
      company: dto.company || null,
      email: dto.email.toLowerCase().trim(),
      phone: dto.phone || null,
      country: dto.country,
      city: dto.city,
      address: dto.address,
      bin: (dto as any).bin || null,
      tin: (dto as any).tin || null,
      notes: dto.notes || null,
    });

    return client.toJSON();
  }

  static async getClients(businessId: string, query: ClientQueryDto) {
    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const skip = (page - 1) * limit;

    const filter: any = {
      businessId,
      isDeleted: false,
    };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOption: any = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const [clientDocs, total] = await Promise.all([
      Client.find(filter).sort(sortOption).skip(skip).limit(limit),
      Client.countDocuments(filter),
    ]);

    const clients = await Promise.all(
      clientDocs.map(async (doc) => {
        const invoiceCount = await Invoice.countDocuments({ clientId: doc.id });
        return {
          ...doc.toJSON(),
          _count: {
            invoices: invoiceCount,
          },
        };
      })
    );

    const totalPages = Math.ceil(total / limit);

    return {
      clients,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  static async getClientById(businessId: string, clientId: string) {
    const client = await Client.findOne({
      _id: clientId,
      businessId,
      isDeleted: false,
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    const recentInvoices = await Invoice.find({ clientId: client.id })
      .sort({ createdAt: -1 })
      .limit(5);

    return {
      ...client.toJSON(),
      invoices: recentInvoices.map((inv) => inv.toJSON()),
    };
  }

  static async updateClient(businessId: string, clientId: string, dto: UpdateClientDto) {
    await this.getClientById(businessId, clientId);

    if (dto.email) {
      const emailConflict = await Client.findOne({
        businessId,
        email: dto.email.toLowerCase().trim(),
        isDeleted: false,
        _id: { $ne: clientId },
      });
      if (emailConflict) {
        throw new ConflictError(`Another client with email "${dto.email}" already exists in this workspace.`);
      }
      dto.email = dto.email.toLowerCase().trim();
    }

    const updatedClient = await Client.findByIdAndUpdate(clientId, { $set: dto }, { new: true });

    if (!updatedClient) {
      throw new NotFoundError('Client not found');
    }

    return updatedClient.toJSON();
  }

  static async deleteClient(businessId: string, clientId: string) {
    await this.getClientById(businessId, clientId);
    await Client.findByIdAndUpdate(clientId, { isDeleted: true });
  }
}
