import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ShippingService } from './shipping.service';
import { CheckShippingZoneDto, CreateShippingZoneDto } from './shipping.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles, Role } from '../common/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('shipping')
@Controller('shipping')
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Get('methods')
  @ApiOperation({ summary: 'Get active live fish shipping methods' })
  async getMethods() {
    return this.shippingService.getShippingMethods();
  }

  @Get('zones')
  @ApiOperation({ summary: 'Get all shipping zones and coverage' })
  async getZones() {
    return this.shippingService.getAllZones();
  }

  @Post('validate')
  @ApiOperation({ summary: 'Validate if destination supports live fish transit and calculate cost' })
  async validateDestination(@Body() dto: CheckShippingZoneDto) {
    return this.shippingService.validateDestination(dto);
  }

  @Post('zones')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update live fish shipping zone (Admin only)' })
  async updateZone(@Body() dto: CreateShippingZoneDto) {
    return this.shippingService.createOrUpdateZone(dto);
  }
}
