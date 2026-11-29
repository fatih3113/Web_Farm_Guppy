import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles, Role } from '../common/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get live real-time store metrics (Admin only)' })
  async getDashboard() {
    return this.adminService.getDashboardSummary();
  }

  @Get('customers')
  @ApiOperation({ summary: 'Get list of registered customers (Admin only)' })
  async getCustomers() {
    return this.adminService.getCustomersList();
  }

  @Get('reports/sales')
  @ApiOperation({ summary: 'Get sales and financial reports (Admin only)' })
  async getSalesReports() {
    return this.adminService.getReportsSales();
  }
}
