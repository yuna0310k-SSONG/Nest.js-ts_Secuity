import { Injectable } from '@nestjs/common';
import { CreateGunDto } from './dto/create-gun.dto';
import { UpdateGunDto } from './dto/update-gun.dto';
import { Guns } from './entities/gun.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class GunsService {
  constructor(
    @InjectRepository(Guns)
    private gunsRepository: Repository<Guns>,
  ) {}

  async create(createGunDto: CreateGunDto) {
    const gun = this.gunsRepository.create(createGunDto);
    return this.gunsRepository.save(gun);
  }

  async findAll() {
    return this.gunsRepository.find();
  }

  async findOne(id: number) {
    return this.gunsRepository.findOne({ where: { id } });
  }

  async update(id: number, updateGunDto: UpdateGunDto) {
    return this.gunsRepository.update(id, updateGunDto);
  }

  async remove(id: number) {
    return this.gunsRepository.delete(id);
  }
}
