import { Repository, DataSource } from 'typeorm';
import { User, UserRole, UserStatus } from '../entities/User';
import { UserProfile } from '../entities/UserProfile';
import { RegisterDto } from '../dto/register.dto';
import { UpdateProfileDto } from '../dto/update-profile.dto';

export class UserRepository extends Repository<User> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.findOne({ where: { phone } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findOne({ where: { email } });
  }

  async findByPhoneOrEmail(phone?: string, email?: string): Promise<User | null> {
    if (phone) {
      return this.findByPhone(phone);
    }
    if (email) {
      return this.findByEmail(email);
    }
    return null;
  }

  async findByIdWithProfile(id: string): Promise<User | null> {
    return this.findOne({
      where: { id },
      relations: ['profile'],
    });
  }

  async findAll(page = 1, pageSize = 10): Promise<{ users: User[]; total: number }> {
    const [users, total] = await this.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['profile'],
    });
    return { users, total };
  }

  async createUser(registerDto: RegisterDto, hashedPassword: string): Promise<User> {
    const user = new User();
    user.phone = registerDto.phone ?? undefined;
    user.email = registerDto.email ?? undefined;
    user.password = hashedPassword;
    user.username = registerDto.username;
    user.role = registerDto.role || UserRole.USER;
    user.status = UserStatus.ACTIVE;
    const profile = new UserProfile();
    user.profile = profile;
    return this.save(user);
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<User | null> {
    const user = await this.findByIdWithProfile(userId);
    if (!user) {
      return null;
    }
    if (updateProfileDto.username) {
      user.username = updateProfileDto.username;
    }
    if (updateProfileDto.avatar) {
      user.avatar = updateProfileDto.avatar;
    }
    if (!user.profile) {
      user.profile = new UserProfile();
      user.profile.userId = userId;
    }
    if (updateProfileDto.realName) {
      user.profile.realName = updateProfileDto.realName;
    }
    if (updateProfileDto.gender) {
      user.profile.gender = updateProfileDto.gender;
    }
    if (updateProfileDto.birthday) {
      user.profile.birthday = new Date(updateProfileDto.birthday);
    }
    if (updateProfileDto.address) {
      user.profile.address = updateProfileDto.address;
    }
    if (updateProfileDto.bio) {
      user.profile.bio = updateProfileDto.bio;
    }
    return this.save(user);
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<boolean> {
    const result = await this.update(userId, { password: hashedPassword });
    return result.affected ? result.affected > 0 : false;
  }

  async updateStatus(userId: string, status: string): Promise<boolean> {
    const result = await this.update(userId, { status });
    return result.affected ? result.affected > 0 : false;
  }

  async deleteUser(userId: string): Promise<boolean> {
    const result = await this.delete(userId);
    return result.affected ? result.affected > 0 : false;
  }

  async existsByPhone(phone: string): Promise<boolean> {
    const count = await this.count({ where: { phone } });
    return count > 0;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.count({ where: { email } });
    return count > 0;
  }
}
