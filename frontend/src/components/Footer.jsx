import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ShieldCheck, HeartHandshake, Award } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 pt-16 pb-12 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Value Proposition Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-slate-900">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-brand-400" />
            </div>
            <div>
              <h4 className="text-white font-bold text-base mb-1">100% Verified Providers</h4>
              <p className="text-xs leading-relaxed">Every professional undergo background verification, experience audit, and skills assessment.</p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-white font-bold text-base mb-1">Upfront Fixed Pricing</h4>
              <p className="text-xs leading-relaxed">No hidden fees or unexpected surcharges. Locked pricing standard upon booking.</p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h4 className="text-white font-bold text-base mb-1">Satisfaction Guaranteed</h4>
              <p className="text-xs leading-relaxed">Dedicated support, real-time booking updates, and 5-star quality service assurance.</p>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 py-12">
          
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-cyan-400 flex items-center justify-center">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Smart ServiceHub</span>
            </div>
            <p className="text-xs leading-relaxed max-w-sm">
              The full-stack service marketplace connecting homeowners and businesses with verified, top-tier professionals.
            </p>
            <div className="text-xs text-slate-500">
              Powered by Node.js, Express, MongoDB, and React.
            </div>
          </div>

          <div>
            <h5 className="text-white font-semibold text-sm mb-4">Marketplace</h5>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/categories" className="hover:text-brand-400 transition-colors font-bold text-slate-200">All Categories</Link></li>
              <li><Link to="/services" className="hover:text-brand-400 transition-colors">Browse Services</Link></li>
              <li><Link to="/services?category=Plumbing" className="hover:text-brand-400 transition-colors">Plumbing</Link></li>
              <li><Link to="/services?category=Electrical%20Services" className="hover:text-brand-400 transition-colors">Electrical</Link></li>
              <li><Link to="/services?category=Home%20Cleaning" className="hover:text-brand-400 transition-colors">Home Cleaning</Link></li>
              <li><Link to="/services?category=AC%20Repair%20%26%20Service" className="hover:text-brand-400 transition-colors">AC Repair</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-semibold text-sm mb-4">Account & Portals</h5>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/login" className="hover:text-brand-400 transition-colors">Customer Login</Link></li>
              <li><Link to="/register?role=PROVIDER" className="hover:text-brand-400 transition-colors">Become a Provider</Link></li>
              <li><Link to="/customer/dashboard" className="hover:text-brand-400 transition-colors">Customer Dashboard</Link></li>
              <li><Link to="/provider/dashboard" className="hover:text-brand-400 transition-colors">Provider Dashboard</Link></li>
              <li><Link to="/admin/dashboard" className="hover:text-brand-400 transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-semibold text-sm mb-4">Demo Accounts</h5>
            <div className="space-y-2 text-[11px] bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <div><span className="text-brand-400 font-bold">Admin:</span> admin@smartservicehub.com</div>
              <div><span className="text-cyan-400 font-bold">Provider:</span> provider@smartservicehub.com</div>
              <div><span className="text-emerald-400 font-bold">Customer:</span> customer@smartservicehub.com</div>
              <div className="text-slate-500 pt-1 border-t border-slate-800">Password: admin123 / provider123 / customer123</div>
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 Smart ServiceHub Platform. Hackathon Edition. All rights reserved.</p>
          <div className="flex space-x-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>API Docs</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
