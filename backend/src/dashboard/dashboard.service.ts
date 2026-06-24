import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, TicketStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  private getUserId(user: any) {
    return user?.id || user?.sub || user?.userId;
  }

  private isAdmin(user: any) {
    return user?.role === Role.ADMIN || user?.role === 'ADMIN';
  }

  async getSummary(user: any) {
    const where: any = {};

    if (!this.isAdmin(user)) {
      where.createdBy = this.getUserId(user);
    }

    const [total, open, inProgress, done, rejected] = await Promise.all([
      this.prisma.ticket.count({ where }),
      this.prisma.ticket.count({
        where: {
          ...where,
          status: TicketStatus.OPEN,
        },
      }),
      this.prisma.ticket.count({
        where: {
          ...where,
          status: TicketStatus.IN_PROGRESS,
        },
      }),
      this.prisma.ticket.count({
        where: {
          ...where,
          status: TicketStatus.DONE,
        },
      }),
      this.prisma.ticket.count({
        where: {
          ...where,
          status: TicketStatus.REJECTED,
        },
      }),
    ]);

    if (this.isAdmin(user)) {
      return {
        role: 'ADMIN',
        total,
        open,
        inProgress,
        done,
        rejected,
      };
    }

    return {
      role: 'USER',
      total,
      running: open + inProgress,
      done,
      open,
      inProgress,
      rejected,
    };
  }
}
