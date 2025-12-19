import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Users } from '../users/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt'; //암호화
import { JwtService } from '@nestjs/jwt';
import { Refreshtokens } from './entities/refreshToken.entity';

@Injectable()
export class AuthsService {
  constructor(
    @InjectRepository(Users) private readonly userRepo: Repository<Users>,
    private readonly jwtService: JwtService,
    @InjectRepository(Refreshtokens)
    private readonly refreshRepo: Repository<Refreshtokens>,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 유저 조회
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) {
      // 이메일이 존재하지 않을 때 unauthorized 예외 처리
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }

    // 비밀번호 일치 검증(bcrypt 사용)
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      // 비밀번호가 틀렸을 때 unauthorized 예외 처리
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }
    return user;
  }
  generateAccessToken(user: Users) {
    return this.jwtService.sign({ email: user.email, tier: 'bronze' });
  }

  async generateRefreshToken(user: Users) {
    // jwtService.sign()은 Promise가 아니기 때문에 await 제거
    const refreshToken = await this.jwtService.signAsync(
      { user: user },
      {
        expiresIn: '1h',
      },
    );

    const hashToken = await bcrypt.hash(refreshToken, 10);

    // hashToken을 쿠키로 주는 것이 아니라 DB에는 실제로 보내는 refreshToken(raw값)을 저장해야 함
    // 하지만 만약 hash값을 DB에 저장하고 싶으면, 검증 시 hash를 비교해야 하므로 인증 로직도 변경해야 함
    // 일단 refreshToken 자체를 저장하도록 변경 (자주 쓰는 방식)
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1시간 후

    const newRefreshToken = this.refreshRepo.create({
      userId: user.id,
      token: hashToken,
      expiresAt: expiresAt,
      revokedAt: null,
    });
    await this.refreshRepo.save(newRefreshToken);
    return refreshToken; // 클라이언트에게는 원본 refreshToken을 전달
  }
}
