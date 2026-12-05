export interface Member {
    _id: string;
    createdAt: string;
    updatedAt: string;
    name: string;
    picture: string | null;
};

// Масив ID учасників
export interface Family {
  _id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  ownerId: string;
  members: string[];
  inviteExpiresAt: string | null;
};

// Масив учасників
export interface FamilyDetails {
  _id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  ownerId: string;
  members: Member[];
  inviteExpiresAt: string | null;
};

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export interface GetFamiliesParams {
  page?: number;
  limit?: number;
};

export interface GetFamiliesResponse {
  data: Family[];
  pagination: Pagination;
};

export interface CreateFamilyPayload {
  name: string;
};

export interface CreateFamilyResponse {
  data: Family;
};

export interface GetFamilyByIdResponse {
  data: FamilyDetails;
};

export interface UpdateFamilyPayload {
  name: string;
};

export interface UpdateFamilyResponse {
  data: Family;
};

export interface GetMembersResponse {
  data: Member[];
};

export interface UpdateOwnerPayload {
  ownerId: string;
};

export interface UpdateOwnerResponse {
  data: Family;
};

export interface RemoveMemberParams {
  familyId: string;
  userId: string;
};

export interface Invitation {
  token: string;
  url: string;
  expiresAt: string;
};

export interface CreateInvitationPayload {
  expiresInDays?: number;
};

export interface CreateInvitationResponse {
  data: Invitation;
};

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
};