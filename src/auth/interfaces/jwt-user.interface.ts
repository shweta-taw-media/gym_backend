import { UserRole } from '../enums/user-role.enum';

export interface JwtUser {
  sub: string;
  email: string;
  role: UserRole;
  gymId: string | null;
  name: string;
}
