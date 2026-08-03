export interface IClientCount {
  invoices: number;
}

export interface IClientResponse {
  id: string;
  businessId: string;
  name: string;
  company?: string | null;
  email: string;
  phone?: string | null;
  country: string;
  city: string;
  address: string;
  bin?: string | null;
  tin?: string | null;
  notes?: string | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  invoices?: any[];
  _count?: IClientCount;
}

export interface IPaginatedClientsResponse {
  clients: IClientResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
