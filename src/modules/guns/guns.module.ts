import { Module } from '@nestjs/common';
import { GunsService } from './guns.service';
import { GunsController } from './guns.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Guns } from './entities/gun.entity';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StringValue } from 'ms'; // ✅ 핵심

@Module({
  imports: [
    TypeOrmModule.forFeature([Guns]),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('TOKEN_SECRETKEY')!,
        signOptions: {
          expiresIn: configService.get<StringValue>('TOKEN_EXPIRES_TIME')!,
          issuer: configService.get<string>('TOKEN_ISSUER'),
        },
      }),
    }),
  ],
  controllers: [GunsController],
  providers: [GunsService],
})
export class GunsModule {}
