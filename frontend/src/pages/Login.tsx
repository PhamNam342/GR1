import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bus, Mail, Lock as LockIcon, Sparkles, MoveRight } from "lucide-react";
import { motion } from "motion/react";
import { Input } from "../components/input";
import { Label } from "../components/label";
import { Button } from "../components/button";
import { ImageWithFallback } from "../components/ImageWithFallback";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { apiUrl } from "../lib/api";
function randomPos(){
    return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight
    }
}
function randomTransition() {
  return {
    duration: Math.random() * 12 + 8,
    repeat: Infinity,
    ease: [0, 0, 1, 1] as const,
  };
}
 export function Login(){
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const auth = useContext(AuthContext);
    const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        initial: randomPos(),
        animate: randomPos(),
        transition: randomTransition(),
      })),
    []
    );  
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch(apiUrl("/api/login"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });

            if (response.ok) {
                const data = await response.json();
                auth?.login(data.token);
                alert(data.message);
                navigate("/home");
            } else {
                const errorData = await response.json();
                alert(errorData.message);
            }
        } catch (error) {
            console.error("Login error:", error);
            alert("An error occurred during login. Please try again.");
        }
    };

    return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      {/* Animated Background Image with Overlay */}
      <div className="absolute inset-0">
        <motion.div
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
        >
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1730127143554-4342739f2732?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXMlMjBoaWdod2F5JTIwbW90aW9uJTIwYmx1ciUyMHRyYXZlbHxlbnwxfHx8fDE3NzQ4MDE1Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Tour bus in motion"
            className="w-full h-full object-cover"
          />
        </motion.div>
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/95 via-purple-900/90 to-pink-900/95"></div>
        {/* Pattern Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(120,119,198,0.3),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(219,39,119,0.2),transparent_50%)]"></div>
      </div>
      
      {/* Animated Decorative Background Elements */}
      <motion.div
        className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.6, 0.3, 0.6],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-br from-teal-400/10 to-emerald-400/10 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.5, 0.2],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      {/* Floating particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-1 h-1 bg-white/30 rounded-full"
          initial={{ x: p.initial.x, y: p.initial.y }}
          animate={{ x: p.animate.x, y: p.animate.y }}
          transition={p.transition}
        />
      ))}
      
      <motion.div
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl p-10 border border-white/60">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <motion.div
                  className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/50"
                  animate={{
                    boxShadow: [
                      "0 10px 40px rgba(99, 102, 241, 0.5)",
                      "0 10px 60px rgba(168, 85, 247, 0.7)",
                      "0 10px 40px rgba(99, 102, 241, 0.5)",
                    ],
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Bus className="w-9 h-9 text-white" />
                </motion.div>
                <motion.div
                  className="absolute -top-1 -right-1"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </motion.div>
              </div>
              <div className="text-center">
                <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  TourBus
                </h1>
                <p className="text-sm text-gray-600 mt-2 font-medium">Attendance Management Portal</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700 font-bold text-sm">
                User Name
              </Label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                <Input
                  id="username"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="h-11 pl-10 border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 rounded-xl text-sm transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700 font-bold text-sm">
                Password
              </Label>
              <div className="relative group">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 pl-10 border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 rounded-xl text-sm transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-end text-sm">
              <a
                href="#"
                className="text-indigo-600 hover:text-indigo-700 font-semibold hover:underline transition-colors"
              >
                Forgot password?
              </a>
            </div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 rounded-xl text-sm font-bold shadow-lg shadow-indigo-300 hover:shadow-xl hover:shadow-indigo-400 transition-all"
              >
                Sign In to Dashboard
                <MoveRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500 font-bold">Secure Login</span>
            </div>
          </div>

          {/* Additional Info */}
          <div className="text-center">
            <p className="text-xs text-gray-500 font-medium">
              Protected by enterprise-grade security
            </p>
          </div>
        </div>

        {/* Footer */}
        <motion.p
          className="text-center mt-6 text-sm text-white/90 font-medium drop-shadow-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          © 2026 TourBus. All rights reserved.
        </motion.p>
      </motion.div>
    </div>
  );
}
