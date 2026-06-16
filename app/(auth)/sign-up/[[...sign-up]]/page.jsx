"use client"

import { SignUp } from '@clerk/nextjs'
import React from 'react'
import { CheckCircle2, Zap, TrendingUp, Users, Shield, ArrowRight } from 'lucide-react'

function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
      <div className="flex flex-col lg:flex-row gap-8 w-full max-w-6xl">
        
        {/* Left - Sign Up Section */}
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
              Start Your Journey
            </h1>
            <p className="text-gray-600">Create your account and take control of your finances</p>
          </div>

          {/* Sign Up Component */}
          <div className="mb-6">
            <SignUp />
          </div>

          {/* Additional Features */}
          <div className="border-t pt-6">
            <p className="text-sm text-gray-600 text-center mb-4">
              Already have an account? <a href="/sign-in" className="text-purple-600 font-semibold hover:text-purple-700">Sign in here</a>
            </p>
            
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-green-900">Free Account</span> - No credit card required. Start exploring today!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right - Benefits & Features */}
        <div className="flex-1 space-y-6">
          
          {/* Main Benefits */}
          <div className="bg-white shadow-xl rounded-2xl p-8 border-2 border-purple-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-500" />
              What You'll Get
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle2 className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">AI-Powered Analytics</h3>
                  <p className="text-sm text-gray-600">Smart insights to optimize your spending</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle2 className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Receipt Scanning</h3>
                  <p className="text-sm text-gray-600">Scan receipts with AI to auto-fill expenses</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Budget Tracking</h3>
                  <p className="text-sm text-gray-600">Set and manage budgets with real-time alerts</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Multi-Account Support</h3>
                  <p className="text-sm text-gray-600">Manage multiple accounts and track investments</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
            <h3 className="text-xl font-bold mb-6">Join Thousands of Users</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-3xl font-bold">10K+</div>
                <p className="text-blue-100 text-sm">Active Users</p>
              </div>
              <div>
                <div className="text-3xl font-bold">₹5B+</div>
                <p className="text-blue-100 text-sm">Tracked</p>
              </div>
            </div>

            <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg border border-white/30">
              <p className="text-sm text-blue-100">
                <span className="font-semibold">Average Savings:</span> ₹12,000/month per user
              </p>
            </div>
          </div>

          {/* Security & Privacy */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
            <div className="flex items-start gap-3">
              <Shield className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-green-900 mb-1">Your Privacy Matters</h4>
                <p className="text-sm text-green-700">
                  End-to-end encrypted. We never sell your data. Complete privacy guaranteed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Page