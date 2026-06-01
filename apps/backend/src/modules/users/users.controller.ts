import { Controller, Get } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('users')
export class UsersController {
  @Roles(Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER)
  @Get('me')
  me() {
    return { scope: 'self', role: 'resolved-from-jwt' };
  }
}
