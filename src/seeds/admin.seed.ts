import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { AppModule } from '../app.module.js';

import {
  User,
  UserDocument,
} from '../database/schemas/user.schema.js';

import {
  Role,
  RoleDocument,
} from '../database/schemas/role.schema.js';

import { AVAILABLE_PERMISSIONS } from '../common/constants/permissions.js';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const configService = app.get(ConfigService);

    const userModel = app.get<Model<UserDocument>>(
      getModelToken(User.name),
    );

    const roleModel = app.get<Model<RoleDocument>>(
      getModelToken(Role.name),
    );

    const email = configService.get<string>('ADMIN_EMAIL');
    const password = configService.get<string>('ADMIN_PASSWORD');
    const mobileNumber = configService.get<string>(
      'ADMIN_MOBILE_NUMBER',
    );

    if (!email || !password || !mobileNumber) {
      throw new Error(
        'ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_MOBILE_NUMBER are required',
      );
    }

    if (password.length < 12) {
      throw new Error(
        'ADMIN_PASSWORD must contain at least 12 characters',
      );
    }

    // Create or update the system Admin role.
    const adminRole = await roleModel.findOneAndUpdate(
      { slug: 'admin' },
      {
        $set: {
          role_name: 'Admin',
          permissions: [...AVAILABLE_PERMISSIONS],
          is_system: true,
        },
        $setOnInsert: {
          slug: 'admin',
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    // Find the administrator account.
    let adminUser = await userModel.findOne({
      email: email.toLowerCase(),
    });

    if (!adminUser) {
      const rounds =
        configService.get<number>('bcryptRounds') || 12;

      const hashedPassword = await bcrypt.hash(
        password,
        rounds,
      );

      adminUser = await userModel.create({
        first_name: 'System',
        last_name: 'Administrator',
        email: email.toLowerCase(),
        mobile_number: mobileNumber,
        password: hashedPassword,
        role_id: adminRole._id,
        is_active: true,
        created_by: null,
        updated_by: null,
      });

      console.log('Initial administrator created.');
    } else {
      // Ensure the existing account has the system Admin role.
      adminUser.role_id = adminRole._id;
      adminUser.is_active = true;

      await adminUser.save();

      console.log('Existing administrator account updated.');
    }

    console.log('Admin email:', adminUser.email);
    console.log('Admin role:', adminRole.role_name);
    console.log('Admin seed completed successfully.');
  } finally {
    await app.close();
  }
}

bootstrap().catch((error) => {
  console.error('Admin seed failed:', error);
  process.exitCode = 1;
});