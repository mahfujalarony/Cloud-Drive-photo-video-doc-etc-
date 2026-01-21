import React from 'react'
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"


const Navbar = () => {
  return (
    <div className='flex justify-between items-center'>
        {/* logo */}
        <div className='flex items-center p-4 gap-2 h-16 cursor-pointer'>
            <img src="/assets/logo.png" alt="Logo" 
            className='h-8 w-8 '
            />
            <span className='font-semibold text-lg text-gray-800'>Cloud Drive</span>
        </div>


        {/* search */}
        <div className='hidden md:block'>
            <Field orientation="horizontal">
                <Input type="search" placeholder="Search..." />
                <Button>Search</Button>
            </Field>
        </div>


        <header className="flex justify-end items-center p-4 gap-4 h-16">
            <SignedOut>
                <SignInButton />
                <SignUpButton>
                <button className="bg-[#6c47ff] text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer">
                    Sign Up
                </button>
                </SignUpButton>
            </SignedOut>
            <SignedIn>
                <UserButton />
            </SignedIn>
        </header>
    </div>
  )
}

export default Navbar
