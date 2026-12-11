import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { createRecord, createSchoolWithAdmin, findRecord, listRecords } from '../utils/repository.js';

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, schoolId: user.schoolId || null, name: user.name },
    env.jwtAccessSecret,
    { expiresIn: '2h' }
  );
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user.id }, env.jwtRefreshSecret, { expiresIn: '7d' });
}

function sessionFor(user) {
  return {
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
    user: publicUser(user)
  };
}

function publicUser(user) {
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return safeUser;
}

export async function login(email, password) {
  const users = await listRecords('users', { email: email.toLowerCase() });
  const user = users.find((candidate) => !candidate.deletedAt);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return null;
  }

  return {
    ...sessionFor(user)
  };
}

export async function createUser(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  return createRecord('users', {
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
    role: input.role,
    schoolId: input.schoolId || null,
    active: true
  });
}

export async function registerSchool(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  const created = await createSchoolWithAdmin(
    { name: input.schoolName, active: true },
    {
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: 'School Admin',
      active: true
    }
  );
  if (!created) return null;
  return sessionFor(created.admin);
}

export async function refresh(refreshToken) {
  try {
    const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
    const user = await findRecord('users', payload.sub);
    return user && !user.deletedAt && user.active !== false ? sessionFor(user) : null;
  } catch {
    return null;
  }
}

export { publicUser };
