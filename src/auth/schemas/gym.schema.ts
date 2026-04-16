import { ObjectId } from 'bson';
import { BeforeInsert, Column, CreateDateColumn, Entity, OneToMany, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.schema';

@Entity('gyms')
export class Gym {
  @PrimaryColumn({ type: 'varchar', length: 24 })
  id!: string;

  @Column({ length: 120 })
  name!: string;

  @Column({ unique: true, length: 160 })
  email!: string;

  @Column({ type: 'varchar', nullable: true, length: 20 })
  phone!: string | null;

  @Column({ nullable: true, type: 'text' })
  address!: string | null;

  @Column({ nullable: true, type: 'text', name: 'logo_url' })
  logoUrl!: string | null;

  @OneToMany(() => User, (user) => user.gym)
  users!: User[];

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
