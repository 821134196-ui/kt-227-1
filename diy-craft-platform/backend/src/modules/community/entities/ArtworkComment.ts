import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Artwork } from './Artwork';
import { User } from '../../user/entities/User';

@Entity('artwork_comments')
@Index('idx_artwork_comments_artwork_id', ['artworkId'])
@Index('idx_artwork_comments_user_id', ['userId'])
@Index('idx_artwork_comments_parent_id', ['parentId'])
@Index('idx_artwork_comments_created_at', ['createdAt'])
export class ArtworkComment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'artwork_id', type: 'uuid' })
  artworkId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId?: string;

  @Column({ type: 'text' })
  content: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Artwork, (artwork) => artwork.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'artwork_id' })
  artwork?: Artwork;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => ArtworkComment, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parent_id' })
  parent?: ArtworkComment;
}
