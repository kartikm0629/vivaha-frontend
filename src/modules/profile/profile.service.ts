 import { authService } from '@/services/auth.service'
 
 export const profileService = {
   updateName: (name: string) => authService.updateMe({ name }),
   changePassword: (currentPassword: string, newPassword: string) =>
     authService.changePassword({ currentPassword, newPassword }),
 }
