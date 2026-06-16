"use client"

import { SignIn } from '@clerk/nextjs';
import React from 'react';
import { Shield, Lock, Zap, Eye, ArrowRight } from 'lucide-react';

function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
      <div className="flex flex-col lg:flex-row gap-8 w-full max-w-6xl">
        
        {/* Left - Sign In Section */}
        <div className="flex-1 bg-white shadow-2xl rounded-2xl p-8 lg:p-12 border-2 border-purple-100">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-lg">F</span>
              </div>
              <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
                FinAI
              </span>
            </div>
            <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600 mb-2">
              Welcome Back!
            </h1>
            <p className="text-gray-600">Manage your finances with AI-powered insights</p>
          </div>

          {/* Sign In Component */}
          <div className="mb-6">
            <SignIn />
          </div>

          {/* Additional Sign In Features */}
          <div className="border-t pt-6">
            <p className="text-sm text-gray-600 text-center mb-4">
              First time here? <a href="/sign-up" className="text-purple-600 font-semibold hover:text-purple-700">Create an account</a>
            </p>
            
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-blue-900">Secure Login</span> - Your data is encrypted and protected with enterprise-grade security
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right - Features & Test Credentials */}
        <div className="flex-1 space-y-6">
          
          {/* Features Section */}
          <div className="bg-white shadow-xl rounded-2xl p-8 border-2 border-purple-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-500" />
              Why FinAI?
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Lock className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Bank-Level Security</h3>
                  <p className="text-sm text-gray-600">Military-grade encryption for all your financial data</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="w-6 h-6 text-pink-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">AI-Powered Insights</h3>
                  <p className="text-sm text-gray-600">Get smart recommendations to save more money</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Eye className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Real-time Tracking</h3>
                  <p className="text-sm text-gray-600">Monitor your spending patterns instantly</p>
                </div>
              </div>
            </div>
          </div>

          {/* Test Credentials Card */}
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 shadow-xl rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-2">Quick Demo</h3>
            <p className="text-purple-100 mb-6">Try the app with test credentials</p>
            
            <div className="bg-white/20 backdrop-blur-sm p-6 rounded-xl border border-white/30 mb-6">
              <div className="mb-4">
                <p className="text-sm text-purple-100">Email:</p>
                <p className="text-lg font-mono font-bold text-white">test@gmail.com</p>
              </div>
              <div>
                <p className="text-sm text-purple-100">Password:</p>
                <p className="text-lg font-mono font-bold text-white">test-user27</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-purple-100">
              <ArrowRight className="w-4 h-4" />
              <span>Ready to explore? Click Sign In above</span>
            </div>
          </div>

          {/* Security Badge */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-900">SSL Encrypted</span>
            </div>
            <p className="text-xs text-blue-700">
              Your login is protected by Clerk's industry-standard security protocols
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Page;
