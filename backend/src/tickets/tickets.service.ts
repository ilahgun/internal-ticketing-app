import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { QueryTicketDto } from './dto/query-ticket.dto';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';
import { Role, TicketStatus } from '@prisma/client';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  private getUserId(user: any) {
    return user?.id || user?.sub || user?.userId;
  }

  private getUserRole(user: any) {
    return user?.role;
  }

  private isAdmin(user: any) {
    return (
      this.getUserRole(user) === Role.ADMIN ||
      this.getUserRole(user) === 'ADMIN'
    );
  }

  private userSelect() {
    return {
      id: true,
      name: true,
      email: true,
      role: true,
    };
  }

  async findAll(query: QueryTicketDto, user: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (!this.isAdmin(user)) {
      where.createdBy = this.getUserId(user);
    }

    if (query.search) {
      where.title = {
        contains: query.search,
        mode: 'insensitive',
      };
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.category) {
      where.category = query.category;
    }

    const [data, total] = await Promise.all([
      this.prisma.ticket.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          creator: {
            select: this.userSelect(),
          },
          assignee: {
            select: this.userSelect(),
          },
          _count: {
            select: {
              comments: true,
              activities: true,
            },
          },
        },
      }),
      this.prisma.ticket.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async create(dto: CreateTicketDto, user: any, attachmentUrl?: string) {
    const userId = this.getUserId(user);

    const ticket = await this.prisma.ticket.create({
      data: {
        title: dto.title,
        category: dto.category,
        priority: dto.priority,
        description: dto.description,
        attachmentUrl,
        status: TicketStatus.OPEN,
        createdBy: userId,
      },
      include: {
        creator: {
          select: this.userSelect(),
        },
        assignee: {
          select: this.userSelect(),
        },
      },
    });

    await this.prisma.ticketActivity.create({
      data: {
        ticketId: ticket.id,
        userId,
        activity: 'User membuat tiket baru',
        newStatus: TicketStatus.OPEN,
      },
    });

    return ticket;
  }

  async findOne(id: string, user: any) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: {
        creator: {
          select: this.userSelect(),
        },
        assignee: {
          select: this.userSelect(),
        },
        comments: {
          orderBy: {
            createdAt: 'asc',
          },
          include: {
            user: {
              select: this.userSelect(),
            },
          },
        },
        activities: {
          orderBy: {
            createdAt: 'asc',
          },
          include: {
            user: {
              select: this.userSelect(),
            },
          },
        },
      },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket tidak ditemukan');
    }

    if (!this.isAdmin(user) && ticket.createdBy !== this.getUserId(user)) {
      throw new ForbiddenException('Tidak memiliki akses ke ticket ini');
    }

    return ticket;
  }

  async updateStatus(id: string, dto: UpdateTicketStatusDto, user: any) {
    if (!this.isAdmin(user)) {
      throw new ForbiddenException(
        'Hanya admin yang dapat mengubah status ticket',
      );
    }

    const existingTicket = await this.prisma.ticket.findUnique({
      where: { id },
    });

    if (!existingTicket) {
      throw new NotFoundException('Ticket tidak ditemukan');
    }

    const updatedTicket = await this.prisma.ticket.update({
      where: { id },
      data: {
        status: dto.status,
      },
      include: {
        creator: {
          select: this.userSelect(),
        },
        assignee: {
          select: this.userSelect(),
        },
      },
    });

    await this.prisma.ticketActivity.create({
      data: {
        ticketId: id,
        userId: this.getUserId(user),
        activity: `Admin mengubah status dari ${existingTicket.status} menjadi ${dto.status}`,
        oldStatus: existingTicket.status,
        newStatus: dto.status,
      },
    });

    return updatedTicket;
  }

  async addComment(id: string, dto: CreateCommentDto, user: any) {
    await this.findOne(id, user);

    const comment = await this.prisma.ticketComment.create({
      data: {
        ticketId: id,
        userId: this.getUserId(user),
        comment: dto.comment,
      },
      include: {
        user: {
          select: this.userSelect(),
        },
      },
    });

    const roleLabel = this.isAdmin(user) ? 'Admin' : 'User';

    await this.prisma.ticketActivity.create({
      data: {
        ticketId: id,
        userId: this.getUserId(user),
        activity: `${roleLabel} menambahkan komentar`,
      },
    });

    return comment;
  }

  async assignTicket(id: string, dto: AssignTicketDto, user: any) {
    if (!this.isAdmin(user)) {
      throw new ForbiddenException('Hanya admin yang dapat assign ticket');
    }

    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket tidak ditemukan');
    }

    const assignedUser = await this.prisma.user.findUnique({
      where: { id: dto.assignedTo },
    });

    if (!assignedUser) {
      throw new NotFoundException('User yang di-assign tidak ditemukan');
    }

    const updatedTicket = await this.prisma.ticket.update({
      where: { id },
      data: {
        assignedTo: dto.assignedTo,
      },
      include: {
        creator: {
          select: this.userSelect(),
        },
        assignee: {
          select: this.userSelect(),
        },
      },
    });

    await this.prisma.ticketActivity.create({
      data: {
        ticketId: id,
        userId: this.getUserId(user),
        activity: `Admin meng-assign ticket ke ${assignedUser.name}`,
      },
    });

    return updatedTicket;
  }
}
