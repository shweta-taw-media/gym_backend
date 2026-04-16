import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ObjectId } from 'bson';
import { UserRole } from '../auth/enums/user-role.enum';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServiceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(actor: JwtUser, dto: CreateServiceDto) {
    this.ensureGymAdmin(actor);

    const service = await this.prisma.gymService.create({
      data: {
        id: new ObjectId().toHexString(),
        gymId: actor.gymId as string,
        name: dto.name,
        description: dto.description ?? null,
        price: dto.price,
      },
    });

    return {
      message: 'Service created successfully',
      service,
    };
  }

  async findAll(actor: JwtUser) {
    this.ensureGymAdmin(actor);

    const services = await this.prisma.gymService.findMany({
      where: { gymId: actor.gymId as string },
      orderBy: { createdAt: 'desc' },
    });

    return {
      total: services.length,
      services,
    };
  }

  async findOne(actor: JwtUser, serviceId: string) {
    this.ensureGymAdmin(actor);

    const service = await this.prisma.gymService.findFirst({
      where: {
        id: serviceId,
        gymId: actor.gymId as string,
      },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return service;
  }

  async update(actor: JwtUser, serviceId: string, dto: UpdateServiceDto) {
    this.ensureGymAdmin(actor);

    const existingService = await this.prisma.gymService.findFirst({
      where: {
        id: serviceId,
        gymId: actor.gymId as string,
      },
    });

    if (!existingService) {
      throw new NotFoundException('Service not found');
    }

    const updateData: {
      name?: string;
      description?: string | null;
      price?: number;
    } = {};

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.price !== undefined) updateData.price = dto.price;

    const service = await this.prisma.gymService.update({
      where: { id: serviceId },
      data: updateData,
    });

    return {
      message: 'Service updated successfully',
      service,
    };
  }

  async remove(actor: JwtUser, serviceId: string) {
    this.ensureGymAdmin(actor);

    const existingService = await this.prisma.gymService.findFirst({
      where: {
        id: serviceId,
        gymId: actor.gymId as string,
      },
    });

    if (!existingService) {
      throw new NotFoundException('Service not found');
    }

    await this.prisma.gymService.delete({
      where: { id: serviceId },
    });

    return {
      message: 'Service deleted successfully',
    };
  }

  private ensureGymAdmin(actor: JwtUser) {
    if (actor.role !== UserRole.GYM_ADMIN) {
      throw new ForbiddenException('Only gym admin can manage services');
    }

    if (!actor.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }
  }
}
