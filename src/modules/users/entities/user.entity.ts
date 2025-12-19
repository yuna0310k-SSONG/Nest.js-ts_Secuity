import { Refreshtokens } from 'src/modules/auths/entities/refreshToken.entity';
import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Index('email', ['email'], { unique: true })
@Index('IDX_97672ac88f789774dd47f7c8be', ['email'], { unique: true })
@Entity('users', { schema: 'armory' })
export class Users {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  id: number;

  @Column('varchar', { name: 'email', unique: true, length: 255 })
  email: string;

  @Column('varchar', { name: 'password', length: 255 })
  password: string;

  @OneToMany(() => Refreshtokens, (refreshtokens) => refreshtokens.user)
  refreshtokens: Refreshtokens[];
}
