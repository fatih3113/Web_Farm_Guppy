import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  getProfile(@Request() req: any) {
    return this.usersService.getProfile(req.user.id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile (name/phone)' })
  updateProfile(
    @Request() req: any,
    @Body() dto: { fullName?: string; phoneNumber?: string },
  ) {
    return this.usersService.updateProfile(req.user.id, dto);
  }

  @Get('me/addresses')
  @ApiOperation({ summary: 'List saved shipping addresses' })
  getAddresses(@Request() req: any) {
    return this.usersService.getAddresses(req.user.id);
  }

  @Post('me/addresses')
  @ApiOperation({ summary: 'Add a new shipping address' })
  createAddress(@Request() req: any, @Body() dto: any) {
    return this.usersService.createAddress(req.user.id, dto);
  }

  @Delete('me/addresses/:id')
  @ApiOperation({ summary: 'Delete a saved shipping address' })
  deleteAddress(@Request() req: any, @Param('id') id: string) {
    return this.usersService.deleteAddress(req.user.id, id);
  }
}
