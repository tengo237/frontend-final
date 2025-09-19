import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Plus, Edit, Trash2, Search, UserCheck, UserX } from 'lucide-react'

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    role: "employe",
  });

  // --- Récupération des employés depuis le backend ---
  useEffect(() => {
    fetch("http://localhost/php-backend1/users/read.php")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.users)) {
          setEmployees(data.users);
        } else {
          console.error("Données invalides du backend :", data);
        }
      })
      .catch((err) => console.error("Erreur de chargement :", err));
  }, []);

  // --- Filtrer les employés pour la recherche ---
  const filteredEmployees = employees.filter((employee) => {
    const nom = employee.nom ?? "";
    const prenom = employee.prenom ?? "";
    const email = employee.email ?? "";
    return (
      nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // --- Create / Update ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingEmployee && formData.password !== formData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas !");
      return;
    }

    
      let res, data;

      if (editingEmployee) {
        res = await fetch("http://localhost/php-backend1/users/update.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingEmployee.id, ...formData }),
        });
        data = await res.json();

        if (data.success) {
          setEmployees(
            employees.map((emp) =>
              emp.id === editingEmployee.id ? { ...emp, ...formData } : emp
            )
          );
          setEditingEmployee(null);
        } else {
          alert("Erreur : " + data.message);
        }
      } else {
          console.log(formData);
        res = await fetch("http://localhost/php-backend1/users/create.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        data = await res.json();
        console.log("Create response data:", data);

        if (data.success) {
          setEmployees([
            ...employees,
            { id: data.id ?? Date.now().toString(), ...formData },
          ]);
        } else {
          alert("Erreur : " + data.message);
        }
      }
    

    resetForm();
    setIsAddDialogOpen(false);
  };

  // --- Edit employé ---
  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      nom: employee.nom ?? "",
      prenom: employee.prenom ?? "",
      email: employee.email ?? "",
      password: "",
      role: employee.role ?? "employe",

    });
    setIsAddDialogOpen(true);
  };

  // --- Delete employé ---
  const handleDelete = async (employeeId) => {
    try {
      const res = await fetch("http://localhost/php-backend1/users/delete.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: employeeId }),
      });
      const data = await res.json();

      if (data.success) {
        setEmployees(employees.filter((emp) => emp.id !== employeeId));
      } else {
        alert("Erreur : " + data.message);
      }
    } catch (error) {
      console.error("Erreur suppression :", error);
      alert("Impossible de supprimer l'employé.");
    }
  };

  // --- Toggle statut ---
  const toggleStatus = async (employeeId) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (!employee) return;

    const newStatus = employee.statut === "actif" ? "inactif" : "actif";

    try {
      const res = await fetch("http://localhost/php-backend1/users/update.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: employeeId, statut: newStatus }),
      });
      const data = await res.json();

      if (data.success) {
        setEmployees(
          employees.map((emp) =>
            emp.id === employeeId ? { ...emp, statut: newStatus } : emp
          )
        );
      } else {
        alert("Erreur : " + data.message);
      }
    } catch (error) {
      console.error("Erreur toggle statut :", error);
      alert("Impossible de changer le statut.");
    }
  };

  // --- Reset formulaire ---
  const resetForm = () => {
    setFormData({
      nom: "",
      prenom: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "employe",
      statut: "actif",
      dateEmbauche: "",
    });
    setEditingEmployee(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des employés</h1>
          <p className="text-gray-600 mt-2">Gérez les comptes et informations des employés</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
          setIsAddDialogOpen(open)
          if (!open) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un employé
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingEmployee ? 'Modifier l\'employé' : 'Ajouter un employé'}
              </DialogTitle>
              <DialogDescription>
                {editingEmployee 
                  ? 'Modifiez les informations de l\'employé ci-dessous.'
                  : 'Remplissez les informations pour créer un nouveau compte employé.'
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prenom">Prénom</Label>
                  <Input
                    id="prenom"
                    value={formData.prenom}
                    onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => setFormData({...formData, nom: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Mot de passe</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required={!editingEmployee}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Vérification mot de passe</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    required={!editingEmployee}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="role">Rôle</Label>
                  <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="employe">Employé</SelectItem>
                      <SelectItem value="administrateur">Administrateur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="statut">Statut</Label>
                  <Select value={formData.statut} onValueChange={(value) => setFormData({...formData, statut: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="actif">Actif</SelectItem>
                      {/* <SelectItem value="inactif">Inactif</SelectItem> */}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateEmbauche">Date d'embauche</Label>
                <Input
                  id="dateEmbauche"
                  type="date"
                  value={formData.dateEmbauche}
                  onChange={(e) => setFormData({...formData, dateEmbauche: e.target.value})}
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit">
                  {editingEmployee ? 'Modifier' : 'Ajouter'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total employés</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Employés actifs</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {employees.filter(emp => emp.statut === 'actif').length}
            </div>
          </CardContent>
        </Card>

        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Employés inactifs</CardTitle>
            <UserX className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {employees.filter(emp => emp.statut === 'inactif').length}
            </div>
          </CardContent>
        </Card> */}
      </div>

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Liste des employés</CardTitle>
              <CardDescription>Gérez les comptes et statuts des employés</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un employé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom complet</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>.</TableHead> 
                <TableHead>Dernière connexion</TableHead>
                 <TableHead className="text-right">Actions</TableHead> 
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell className="font-medium">{employee.prenom} {employee.nom}</TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>
                    <Badge variant={employee.role === 'administrateur' ? 'default' : 'secondary'}>
                      {employee.role === 'administrateur' ? 'Admin' : 'Employé'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={employee.statut === 'actif' ? 'default' : 'destructive'}
                      className={employee.statut === 'actif' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {employee.statut}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {employee.dateEmbauche ? new Date(employee.dateEmbauche).toLocaleDateString('fr-FR') : '-'}
                  </TableCell>
                  <TableCell>
                    {employee.derniereConnexion 
                      ? new Date(employee.derniereConnexion).toLocaleDateString('fr-FR')
                      : 'Jamais connecté'
                    }
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" size="sm" onClick={() => toggleStatus(employee.id)}>
                        {employee.statut === 'actif' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleEdit(employee)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer l'employé</AlertDialogTitle>
                            <AlertDialogDescription>
                              Êtes-vous sûr de vouloir supprimer {employee.prenom} {employee.nom} ? 
                              Cette action est irréversible.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(employee.id)}>
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
