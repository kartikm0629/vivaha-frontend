 'use client'
 import { useCallback, useState } from 'react'
 import { profileService } from '@/modules/profile/profile.service'
 
 export function useProfile() {
   const [isSavingName, setIsSavingName] = useState(false)
   const [isSavingPassword, setIsSavingPassword] = useState(false)
 
   const updateName = useCallback(async (name: string) => {
     setIsSavingName(true)
     try {
       await profileService.updateName(name)
     } finally {
       setIsSavingName(false)
     }
   }, [])
 
   const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
     setIsSavingPassword(true)
     try {
       await profileService.changePassword(currentPassword, newPassword)
     } finally {
       setIsSavingPassword(false)
     }
   }, [])
 
   return { updateName, changePassword, isSavingName, isSavingPassword }
 }
