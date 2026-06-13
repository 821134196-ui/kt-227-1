import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Artwork } from './Artwork';
import { User } from '../../user/entities/User';

@Entity('artwork_likes')
@Unique('uk_artwork_likes_user_artwork', ['artworkId', 'userId'])
@Index('idx_artwork_likes_artwork_id', ['artworkId'])
@Index('idx_artwork_likes_user_id', ['userId'])
@Index('idx_artwork_likes_created_at', ['createdAt'])
export class ArtworkLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'artwork_id', type: 'uuid' })
  artworkId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Artwork, (artwork) => artwork.likes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'artwork_id' })
  artwork?: Artwork;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
