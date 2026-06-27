import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Promotion, PromotionType } from './entities/promotion.entity';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';

@Injectable()
export class PromotionsService {
  constructor(
    @InjectRepository(Promotion)
    private promotionRepository: Repository<Promotion>,
  ) { }

  async create(createPromotionDto: CreatePromotionDto): Promise<Promotion> {
    const promotion = this.promotionRepository.create(createPromotionDto);
    
    if (promotion.type === PromotionType.PERCENTAGE) {
      promotion.discountAmount = 0;
    } else if (promotion.type === PromotionType.FIXED_AMOUNT) {
      promotion.discountPercentage = 0;
    }

    return await this.promotionRepository.save(promotion);
  }

  async findAll(): Promise<Promotion[]> {
    return await this.promotionRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findActive(): Promise<Promotion[]> {
    return await this.promotionRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Promotion> {
    const promotion = await this.promotionRepository.findOne({
      where: { id },
    });

    if (!promotion) {
      throw new NotFoundException(`Promoción con ID '${id}' no encontrada`);
    }

    return promotion;
  }

  async update(
    id: string,
    updatePromotionDto: UpdatePromotionDto,
  ): Promise<Promotion> {
    const promotion = await this.findOne(id);
    Object.assign(promotion, updatePromotionDto);

    if (promotion.type === PromotionType.PERCENTAGE) {
      promotion.discountAmount = 0;
    } else if (promotion.type === PromotionType.FIXED_AMOUNT) {
      promotion.discountPercentage = 0;
    }

    return await this.promotionRepository.save(promotion);
  }

  async remove(id: string): Promise<void> {
    const promotion = await this.findOne(id);
    await this.promotionRepository.remove(promotion);
  }

  async calculateDiscount(
    promotionId: string,
    orderAmount: number,
  ): Promise<{ promotionId: string; orderAmount: number; discountCalculated: number; finalAmount: number }> {
    const promotion = await this.findOne(promotionId);

    let discount = 0;
    switch (promotion.type) {
      case PromotionType.PERCENTAGE:
        discount = (orderAmount * (promotion.discountPercentage || 0)) / 100;
        break;
      case PromotionType.FIXED_AMOUNT:
        discount = promotion.discountAmount || 0;
        break;
    }

    discount = Math.min(discount, orderAmount); // No puede ser mayor que el total

    return {
      promotionId,
      orderAmount,
      discountCalculated: discount,
      finalAmount: orderAmount - discount,
    };
  }
}
