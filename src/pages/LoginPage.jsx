import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAuth } from '../contexts/AuthContext'
import { Building2, Users, Calendar, Video } from 'lucide-react'
import logo from '../assets/logo.jpg' 

export default function LoginPage() {

  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { isAuthenticated, user, login } = useAuth()

  // Redirection si déjà connecté
  if (isAuthenticated) {
    return <Navigate to={user?.role !== 'administrateur' ? '/admin' : '/employee'} replace />
  }

  const handleSubmit = async (e) => {
    if (loading) return
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // 🔹 Modification : appel à ton backend PHP via fetch
      const response = await fetch('http://localhost/php-backend1/auth/login.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json' // 🔹 Important pour que PHP comprenne JSON
        },
        body: JSON.stringify({ email: email, password: motDePasse }) // 🔹 Les clés doivent correspondre à ce que PHP attend
      })

      // 🔹 Modification : récupération de la réponse JSON
      const data = await response.json()

      console.log("Login response data:", data)

      if (!data.success) {
        // 🔹 Modification : affichage du message d'erreur retourné par le backend
        setError(data.message || 'Erreur de connexion')
      } else {
        // 🔹 Modification : connexion réussie
        // Tu peux ici appeler le login du contexte si tu veux stocker l'utilisateur
         // 🔹 Cette ligne dépend de ton AuthContext
         const user = data.user
         const res = await login(user)
         console.log("Login context response:", res)
      }
    } catch (err) {
      console.log(err)
      setError(`Impossible de se connecter au serveur ${err}`)
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header avec logo et titre */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-500 p-3 rounded-full">
                <img src={logo} alt="Logo de l'entreprise" width={150} className="rounded-full"/>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">PulseBusiness</h1>
          <p className="text-gray-600">Gestion du Planning et Visioconférence</p>
        </div>

        {/* Fonctionnalités */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="text-center">
            <div className="bg-white p-3 rounded-lg shadow-sm mb-2">
              <Users className="h-6 w-6 text-blue-600 mx-auto" />
            </div>
            <p className="text-xs text-gray-600">Gestion Employés</p>
          </div>
          <div className="text-center">
            <div className="bg-white p-3 rounded-lg shadow-sm mb-2">
              <Calendar className="h-6 w-6 text-green-600 mx-auto" />
            </div>
            <p className="text-xs text-gray-600">Planning</p>
          </div>
          <div className="text-center">
            <div className="bg-white p-3 rounded-lg shadow-sm mb-2">
              <Video className="h-6 w-6 text-purple-600 mx-auto" />
            </div>
            <p className="text-xs text-gray-600">Visioconférence</p>
          </div>
        </div>

        {/* Formulaire de connexion */}
        <Card>
          <CardHeader>
            <CardTitle>Connexion</CardTitle>
            <CardDescription>
              Connectez-vous à votre compte pour accéder à l'application
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre.email@entreprise.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  required
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Connexion... ' : 'Se connecter'}
              </Button>
            </form>

           
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

