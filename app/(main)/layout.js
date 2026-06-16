import React from 'react';
import Sidebar from '@/components/sidebar';
import { checkUser } from '@/lib/checkUser';

async function layout({ children }) {
  await checkUser(); // Sync user to database
  
  return (
    <div className="flex">
      <Sidebar />
      <div className='ml-64 container mx-auto pt-24 pb-12 px-6'>{children}</div>
    </div>
  );
}

export default layout;