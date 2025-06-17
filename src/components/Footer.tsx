
import { Phone, Mail, Globe, Linkedin, Github, Building } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mb-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-2">Created by</h3>
            <h2 className="text-2xl sm:text-3xl font-bold text-gradient mb-4">Aman Chauhan</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
            <a 
              href="tel:+91-9837408849" 
              className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
            >
              <Phone className="w-5 h-5 text-blue-400 flex-shrink-0" />
              <span className="text-sm sm:text-base">+91-9837408849</span>
            </a>
            
            <a 
              href="mailto:aman.chauhan2022@vitstudent.ac.in" 
              className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
            >
              <Mail className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-sm sm:text-base truncate">aman.chauhan2022@vitstudent.ac.in</span>
            </a>
            
            <a 
              href="https://amanch.netlify.app/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
            >
              <Globe className="w-5 h-5 text-purple-400 flex-shrink-0" />
              <span className="text-sm sm:text-base">Portfolio</span>
            </a>
            
            <a 
              href="https://linkedin.com/in/aman-chauhan-128552256" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
            >
              <Linkedin className="w-5 h-5 text-blue-500 flex-shrink-0" />
              <span className="text-sm sm:text-base">LinkedIn</span>
            </a>
            
            <a 
              href="https://github.com/amanchauhan786" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
            >
              <Github className="w-5 h-5 text-gray-300 flex-shrink-0" />
              <span className="text-sm sm:text-base">GitHub</span>
            </a>
            
            <a 
              href="https://www.linkedin.com/company/cropskyofficial/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center sm:justify-start gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
            >
              <Building className="w-5 h-5 text-orange-400 flex-shrink-0" />
              <span className="text-sm sm:text-base">Cropsky</span>
            </a>
          </div>
          
          <div className="border-t border-gray-700 pt-6">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} FitForge AI. Created with ❤️ by Aman Chauhan
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
