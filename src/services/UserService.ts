import connectToDatabase from '@/lib/mongodb';
import User, { IUser } from '@/models/User';

export interface CreateUserData {
  linkedinId: string;
  firstName: string;
  lastName: string;
  email: string;
  provider: 'linkedin';
  profilePicture?: string;
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  profilePicture?: string;
  lastLoginAt?: Date;
}

export class UserService {
  /**
   * Find a user by their LinkedIn ID
   */
  static async findByLinkedInId(linkedinId: string): Promise<IUser | null> {
    await connectToDatabase();
    return User.findOne({ linkedinId }).exec();
  }

  /**
   * Find a user by their email
   */
  static async findByEmail(email: string): Promise<IUser | null> {
    await connectToDatabase();
    return User.findOne({ email: email.toLowerCase() }).exec();
  }

  /**
   * Find a user by their MongoDB _id
   */
  static async findById(id: string): Promise<IUser | null> {
    await connectToDatabase();
    return User.findById(id).exec();
  }

  /**
   * Create a new user
   */
  static async createUser(userData: CreateUserData): Promise<IUser> {
    await connectToDatabase();
    
    const user = new User({
      linkedinId: userData.linkedinId,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email.toLowerCase(),
      provider: userData.provider,
      profilePicture: userData.profilePicture,
      lastLoginAt: new Date()
    });

    return user.save();
  }

  /**
   * Update an existing user
   */
  static async updateUser(linkedinId: string, updateData: UpdateUserData): Promise<IUser | null> {
    await connectToDatabase();
    
    const updatePayload: Partial<IUser> = { ...updateData };
    if (updateData.email) {
      updatePayload.email = updateData.email.toLowerCase();
    }

    return User.findOneAndUpdate(
      { linkedinId },
      { $set: updatePayload },
      { new: true, runValidators: true }
    ).exec();
  }

  /**
   * Create or update a user (upsert operation)
   * This is useful for OAuth where we want to update existing users or create new ones
   */
  static async upsertUser(userData: CreateUserData): Promise<IUser> {
    await connectToDatabase();
    
    const updateData = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email.toLowerCase(),
      provider: userData.provider,
      profilePicture: userData.profilePicture,
      lastLoginAt: new Date()
    };

    const user = await User.findOneAndUpdate(
      { linkedinId: userData.linkedinId },
      { 
        $set: updateData,
        $setOnInsert: { linkedinId: userData.linkedinId }
      },
      { 
        new: true, 
        upsert: true, 
        runValidators: true 
      }
    ).exec();

    return user;
  }

  /**
   * Update user's last login time
   */
  static async updateLastLogin(linkedinId: string): Promise<IUser | null> {
    await connectToDatabase();
    
    return User.findOneAndUpdate(
      { linkedinId },
      { $set: { lastLoginAt: new Date() } },
      { new: true }
    ).exec();
  }

  /**
   * Delete a user
   */
  static async deleteUser(linkedinId: string): Promise<boolean> {
    await connectToDatabase();
    
    const result = await User.deleteOne({ linkedinId }).exec();
    return result.deletedCount > 0;
  }

  /**
   * Get user statistics
   */
  static async getUserStats() {
    await connectToDatabase();
    
    const totalUsers = await User.countDocuments().exec();
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
    }).exec();

    return {
      totalUsers,
      recentUsers
    };
  }
}

export default UserService;