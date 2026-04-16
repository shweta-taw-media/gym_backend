import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGymDto } from './dto/create-gym.dto';
import { UpdateGymDto } from './dto/update-gym.dto';
import { ObjectId } from 'bson';

@Injectable()
export class GymService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateGymDto) {
    const emailExists = await this.prisma.gym.findUnique({
      where: { email: dto.email },
    });

    if (emailExists) {
      throw new BadRequestException('Gym email already exists');
    }

    const gym = await this.prisma.gym.create({
      data: {
        id: new ObjectId().toHexString(),
        name: dto.name,
        email: dto.email,
        phone: dto.phone || null,
        address: dto.address || null,
        logoUrl: dto.logoUrl || null,
      },
    });

    return {
      message: 'Gym created successfully',
      data: gym,
    };
  }

  async findAll() {
    const gyms = await this.prisma.gym.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return {
      total: gyms.length,
      data: gyms,
    };
  }

  async findOne(gymId: string) {
    const gym = await this.prisma.gym.findUnique({
      where: { id: gymId },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (!gym) {
      throw new NotFoundException(`Gym with id ${gymId} not found`);
    }

    return {
      data: gym,
    };
  }

  async update(gymId: string, dto: UpdateGymDto) {
    const gym = await this.prisma.gym.findUnique({
      where: { id: gymId },
    });

    if (!gym) {
      throw new NotFoundException(`Gym with id ${gymId} not found`);
    }

    if (dto.email && dto.email !== gym.email) {
      const existingEmail = await this.prisma.gym.findUnique({
        where: { email: dto.email },
      });

      if (existingEmail) {
        throw new BadRequestException('Gym email already exists');
      }
    }

    const updateData: Record<string, any> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.phone !== undefined) updateData.phone = dto.phone || null;
    if (dto.address !== undefined) updateData.address = dto.address || null;
    if (dto.logoUrl !== undefined) updateData.logoUrl = dto.logoUrl || null;

    const updatedGym = await this.prisma.gym.update({
      where: { id: gymId },
      data: updateData,
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return {
      message: 'Gym updated successfully',
      data: updatedGym,
    };
  }

  async delete(gymId: string) {
    const gym = await this.prisma.gym.findUnique({
      where: { id: gymId },
    });

    if (!gym) {
      throw new NotFoundException(`Gym with id ${gymId} not found`);
    }

    await this.prisma.gym.delete({
      where: { id: gymId },
    });

    return {
      message: 'Gym deleted successfully',
    };
  }
}

