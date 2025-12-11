import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { registerSchema, loginSchema } from '../lib/validation';
import { AuthRequest } from '../lib/middleware';

export class AuthController {
  private authService = new AuthService();

  async register(req: Request, res: Response) {
    try {
      const validated = registerSchema.parse(req.body);
      const user = await this.authService.register(
        validated.email,
        validated.password,
        validated.name
      );
      res.status(201).json({ user });
    } catch (error: any) {
      if (error.message === 'User already exists') {
        res.status(409).json({ error: error.message });
      } else {
        res.status(400).json({ error: error.message || 'Registration failed' });
      }
    }
  }

  async login(req: Request, res: Response) {
    try {
      const validated = loginSchema.parse(req.body);
      const result = await this.authService.login(validated.email, validated.password);
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ error: error.message || 'Login failed' });
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        res.status(400).json({ error: 'Refresh token required' });
        return;
      }

      const result = await this.authService.refresh(refreshToken);
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ error: error.message || 'Token refresh failed' });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        await this.authService.logout(refreshToken);
      }
      res.json({ message: 'Logged out successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Logout failed' });
    }
  }

  async me(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      res.json({
        user: {
          id: req.user.userId,
          email: req.user.email,
          role: req.user.role,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to get user info' });
    }
  }
}

