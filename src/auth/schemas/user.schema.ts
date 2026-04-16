import { ObjectId } from 'bson';
import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../enums/user-role.enum';
import { Gym } from './gym.schema';

@Entity('users')
export class User {
  @PrimaryColumn({ type: 'varchar', length: 24 })
  id!: string;

  @Column({ type: 'varchar', length: 24, nullable: true, name: 'gym_id' })
  gymId!: string | null;

  @ManyToOne(() => Gym, (gym) => gym.users, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'gym_id' })
  gym!: Gym | null;

  @Column({ length: 120 })
  name!: string;

  @Column({ unique: true, length: 160 })
  email!: string;

  @Column({ length: 255 })
  password!: string;

  @Column({ type: 'varchar', nullable: true, length: 255, name: 'password_reset_token' })
  passwordResetToken!: string | null;

  @Column({ type: 'timestamp', nullable: true, name: 'password_reset_token_expires_at' })
  passwordResetTokenExpiresAt!: Date | null;

  @Column({ type: 'enum', enum: UserRole })
  role!: UserRole;

  @Column({ type: 'varchar', nullable: true, length: 20 })
  phone!: string | null;

  @Column({ default: true, name: 'is_active' })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @BeforeInsert()
  generateId() {
    if (!this.id) {
      this.id = new ObjectId().toHexString();
    }
  }
}
