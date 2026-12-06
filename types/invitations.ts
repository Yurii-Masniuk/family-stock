import { Family } from "./families";

export interface InvitationPreview {
  familyId: string;
  name: string;
  expiresAt: string;
};

export interface GetInvitationPreviewResponse {
  data: InvitationPreview;
};

export interface AcceptInvitationResponse {
  data: Family;
}