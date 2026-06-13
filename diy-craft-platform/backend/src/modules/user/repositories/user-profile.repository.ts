import { Repository, DataSource } from 'typeorm';
import { UserProfile, Gender } from '../entities/UserProfile';

export interface UpdateUserProfileDto {
  realName?: string;
  gender?: Gender;
  birthday?: Date;
  address?: string;
  bio?: string;
}

export class UserProfileRepository extends Repository<UserProfile> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(UserProfile, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByUserId(userId: string): Promise<UserProfile | null> {
    return this.findOne({ where: { userId } });
  }

  async findByUserIdWithUser(userId: string): Promise<UserProfile | null> {
    return this.findOne({
      where: { userId },
      relations: ['user'],
    });
  }

  async createProfile(userId: string, dto?: Partial<UpdateUserProfileDto>): Promise<UserProfile> {
    const profile = new UserProfile();
    profile.userId = userId;
    if (dto) {
      if (dto.realName !== undefined) {
        profile.realName = dto.realName;
      }
      if (dto.gender !== undefined) {
        profile.gender = dto.gender;
      }
      if (dto.birthday !== undefined) {
        profile.birthday = dto.birthday;
      }
      if (dto.address !== undefined) {
        profile.address = dto.address;
      }
      if (dto.bio !== undefined) {
        profile.bio = dto.bio;
      }
    }
    return this.save(profile);
  }

  async updateProfile(userId: string, dto: UpdateUserProfileDto): Promise<UserProfile | null> {
    let profile = await this.findByUserId(userId);
    if (!profile) {
      profile = new UserProfile();
      profile.userId = userId;
    }
    if (dto.realName !== undefined) {
      profile.realName = dto.realName;
    }
    if (dto.gender !== undefined) {
      profile.gender = dto.gender;
    }
    if (dto.birthday !== undefined) {
      profile.birthday = dto.birthday;
    }
    if (dto.address !== undefined) {
      profile.address = dto.address;
    }
    if (dto.bio !== undefined) {
      profile.bio = dto.bio;
    }
    return this.save(profile);
  }

  async deleteProfile(userId: string): Promise<boolean> {
    const result = await this.delete({ userId });
    return result.affected ? result.affected > 0 : false;
  }

  async existsByUserId(userId: string): Promise<boolean> {
    const count = await this.count({ where: { userId } });
    return count > 0;
  }
}
