import { QueryClient, injectQuery } from "@tanstack/angular-query";

import { AdminUsersService } from "../../api/endpoints/admin-users/admin-users.service";
import { TenantMembersService } from "../../api/endpoints/tenant-members/tenant-members.service";
import { TenantRolesService } from "../../api/endpoints/tenant-roles/tenant-roles.service";
import type {
  CreateSysUserRequest,
  SysRole,
  TenantMemberStatus,
  TenantMemberUserView,
  UpdateSysUserRequest,
} from "../../api/endpoints/model";