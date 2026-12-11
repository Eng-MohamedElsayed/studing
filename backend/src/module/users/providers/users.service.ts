import { BadRequestException, Injectable, Logger, NotFoundException, RequestTimeoutException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from '../dto/create-user.dto.js';
import { UpdateUserDto } from '../dto/update-user.dto.js';
import { User } from '../entities/user.entity.js';

@Injectable()
export class UsersService {
  private logger=new Logger() 
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.getUserById(id);
    if (!user) {
      throw new NotFoundException(`User with id "${id}" was not found`);
    }

    return user;
  }

  async create(createUserDto: CreateUserDto){
    //handle execption database Error
    let existingUser=undefined
    try {
      existingUser= await this.usersRepository.findOne({
        where:{
          email:createUserDto.email
        }
      });
    } catch (error:any) {
      this.logger.error("unable to connecting to database")
      throw new RequestTimeoutException('unable to connecting to database',{description:"Error Connecting to databases"})
    }
    if(existingUser){
      this.logger.error('the user is already exits')
      throw new BadRequestException('the user is already exits')
    }
    return this.usersRepository.save(createUserDto);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepository.preload({
      id,
      ...updateUserDto,
    });
    if (!user) {
      throw new NotFoundException(`User with id "${id}" was not found`);
    }

    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<{ id: string; deleted: true }> {
    const result = await this.usersRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`User with id "${id}" was not found`);
    }

    return { id, deleted: true };
  }

  async getUserById(id: string): Promise<User | undefined> {
    return (await this.usersRepository.findOneBy({ id })) ?? undefined;
  }
}
