import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_FILE = path.join(process.cwd(), 'src/data/users.json');

// Ensure directory exists
const dir = path.dirname(DB_FILE);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

function loadUsers(): any[] {
  let users: any[] = [];
  try {
    if (fs.existsSync(DB_FILE)) {
      users = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error("Failed to load users database, resetting to empty:", err);
  }

  // Pre-seed the requested user account for instant testing
  const seedEmail = "mokshi@gmail.com";
  if (!users.some(u => u.email?.toLowerCase() === seedEmail.toLowerCase())) {
    const hashedPassword = bcrypt.hashSync("mokshi@333", 10);
    users.push({
      _id: "mokshi-seed",
      name: "Mokshi",
      mobile: "+91 99999 88888",
      email: seedEmail,
      password: hashedPassword,
      createdAt: new Date()
    });
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), 'utf-8');
    } catch (err) {
      console.error("Failed to write seed user:", err);
    }
  }

  return users;
}

function saveUsers(users: any[]) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to save users database:", err);
  }
}

export class User {
  _id: string;
  name: string;
  mobile: string;
  email: string;
  password: string;
  createdAt: Date;

  constructor(data: any) {
    this._id = data._id || Math.random().toString(36).substring(2, 9);
    this.name = data.name;
    this.mobile = data.mobile;
    this.email = data.email;
    this.password = data.password;
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
  }

  async save() {
    const users = loadUsers();
    // Check duplicates
    if (users.some(u => u.email === this.email)) {
      throw new Error("Email already registered");
    }
    if (users.some(u => u.mobile === this.mobile)) {
      throw new Error("Mobile number already registered");
    }
    const userData = {
      _id: this._id,
      name: this.name,
      mobile: this.mobile,
      email: this.email,
      password: this.password,
      createdAt: this.createdAt
    };
    users.push(userData);
    saveUsers(users);
    return this;
  }

  static async findOne(query: { email?: string; mobile?: string }) {
    const users = loadUsers();
    const found = users.find(u => {
      if (query.email && u.email?.toLowerCase() === query.email.toLowerCase()) return true;
      if (query.mobile && u.mobile === query.mobile) return true;
      return false;
    });
    if (found) {
      return new User(found);
    }
    return null;
  }
}
