import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ name: 'action_logs' })
export class ActionLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  action: string;

  @Column({ type: 'json', nullable: true })
  data: Record<string, any>; 

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;
}