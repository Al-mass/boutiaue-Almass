// ==================== PRODUITS ====================
let produits = [];

// Charger les produits depuis produits.json
async function chargerProduits() {
    try {
        const response = await fetch('produits.json');
        produits = await response.json();
        console.log('Produits chargés:', produits); // Vérifier dans la console
        return produits;
    } catch (error) {
        console.error('Erreur chargement produits:', error);
        return [];
    }
}

// Formater les prix en FCFA
function formatPrixFCFA(prix) {
    return new Intl.NumberFormat('fr-FR').format(prix) + ' FCFA';
}

// Obtenir le nom de la catégorie en français
function getCategorieNom(categorie) {
    switch(categorie) {
        case 'femme': return 'Femme';
        case 'homme': return 'Homme';
        case 'accessoires': return 'Accessoires';
        default: return categorie;
    }
}

// Afficher tous les produits
function afficherProduits(produitsAFficher) {
    const produitsGrid = document.getElementById('produits-grid');
    if (!produitsGrid) {
        console.error('Élément produits-grid non trouvé');
        return;
    }
    
    if (!produitsAFficher || produitsAFficher.length === 0) {
        produitsGrid.innerHTML = '<p style="text-align: center; padding: 50px;">Aucun produit trouvé.</p>';
        return;
    }
    
    produitsGrid.innerHTML = produitsAFficher.map(produit => `
        <div class="produit-card">
            <img src="${produit.image}" alt="${produit.nom}" class="produit-image" onerror="this.src='https://via.placeholder.com/300x300?text=Image+non+trouvée'">
            <div class="produit-info">
                <h3>${produit.nom}</h3>
                <p class="categorie">${getCategorieNom(produit.categorie)}</p>
                <p class="prix">${formatPrixFCFA(produit.prix)}</p>
                <button class="btn-ajouter" onclick="ajouterAuPanier(${produit.id})">
                    Ajouter au panier
                </button>
            </div>
        </div>
    `).join('');
}

// Afficher les produits vedettes
function afficherProduitsVedettes() {
    const featuredGrid = document.getElementById('featured-grid');
    if (!featuredGrid) return;
    
    const vedettes = produits.slice(0, 6);
    
    featuredGrid.innerHTML = vedettes.map(produit => `
        <div class="featured-item">
            <img src="${produit.image}" alt="${produit.nom}" onerror="this.src='https://via.placeholder.com/300x300?text=Image+non+trouvée'">
            <h3>${produit.nom}</h3>
            <p>${formatPrixFCFA(produit.prix)}</p>
            <button class="btn-small" onclick="ajouterAuPanier(${produit.id})">Ajouter au panier</button>
        </div>
    `).join('');
}

// Filtrer les produits
function filtrerProduits(categorie) {
    if (categorie === 'all') {
        return produits;
    }
    return produits.filter(p => p.categorie === categorie);
}

// ==================== PANIER (localStorage) ====================
function getPanier() {
    const panier = localStorage.getItem('panier');
    return panier ? JSON.parse(panier) : [];
}

function sauvegarderPanier(panier) {
    localStorage.setItem('panier', JSON.stringify(panier));
    mettreAJourCompteurPanier();
}

// Ajouter au panier - Fonction globale
window.ajouterAuPanier = function(produitId) {
    console.log('Ajout au panier, ID:', produitId);
    let panier = getPanier();
    const produit = produits.find(p => p.id === produitId);
    
    if (!produit) {
        console.error('Produit non trouvé:', produitId);
        alert('Produit non trouvé');
        return;
    }
    
    const existant = panier.find(item => item.id === produitId);
    
    if (existant) {
        existant.quantite++;
    } else {
        panier.push({
            id: produit.id,
            nom: produit.nom,
            prix: produit.prix,
            image: produit.image,
            quantite: 1
        });
    }
    
    sauvegarderPanier(panier);
    alert(`${produit.nom} ajouté au panier !`);
}

// Supprimer du panier
window.supprimerDuPanier = function(produitId) {
    let panier = getPanier();
    panier = panier.filter(item => item.id !== produitId);
    sauvegarderPanier(panier);
    if (window.location.pathname.includes('panier.html')) {
        location.reload();
    }
}

// Modifier quantité
window.modifierQuantite = function(produitId, nouvelleQuantite) {
    if (nouvelleQuantite < 1) {
        supprimerDuPanier(produitId);
        return;
    }
    
    let panier = getPanier();
    const item = panier.find(item => item.id === produitId);
    if (item) {
        item.quantite = parseInt(nouvelleQuantite);
        sauvegarderPanier(panier);
        if (window.location.pathname.includes('panier.html')) {
            location.reload();
        }
    }
}

function mettreAJourCompteurPanier() {
    const panier = getPanier();
    const total = panier.reduce((sum, item) => sum + item.quantite, 0);
    const compteur = document.getElementById('panier-compteur');
    if (compteur) {
        compteur.textContent = total;
    }
}

// ==================== COMMANDES (localStorage) ====================
function getCommandes() {
    const commandes = localStorage.getItem('commandes');
    return commandes ? JSON.parse(commandes) : [];
}

function sauvegarderCommandes(commandes) {
    localStorage.setItem('commandes', JSON.stringify(commandes));
}

window.passerCommande = function(commandeData) {
    const commandes = getCommandes();
    const nouvelleCommande = {
        id: Date.now(),
        date: new Date().toISOString(),
        ...commandeData,
        statut: 'en_attente'
    };
    
    commandes.push(nouvelleCommande);
    sauvegarderCommandes(commandes);
    
    // Vider le panier
    localStorage.removeItem('panier');
    mettreAJourCompteurPanier();
    
    return nouvelleCommande.id;
}

// ==================== MESSAGES (localStorage) ====================
function getMessages() {
    const messages = localStorage.getItem('messages');
    return messages ? JSON.parse(messages) : [];
}

function sauvegarderMessages(messages) {
    localStorage.setItem('messages', JSON.stringify(messages));
}

function envoyerMessage(nom, email, message) {
    const messages = getMessages();
    const nouveauMessage = {
        id: Date.now(),
        nom: nom,
        email: email,
        message: message,
        date: new Date().toISOString(),
        lu: false
    };
    
    messages.push(nouveauMessage);
    sauvegarderMessages(messages);
    return true;
}

// ==================== INITIALISATION ====================
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Page chargée, initialisation...');
    
    // Charger les produits
    await chargerProduits();
    
    // Vérifier si des produits ont été chargés
    if (produits.length === 0) {
        console.error('Aucun produit chargé ! Vérifiez produits.json');
        return;
    }
    
    // Afficher les produits
    afficherProduits(produits);
    afficherProduitsVedettes();
    mettreAJourCompteurPanier();
    
    // Gestion des filtres
    const filtresBtns = document.querySelectorAll('.filtre-btn');
    filtresBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filtresBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const categorie = this.getAttribute('data-categorie');
            const produitsFiltres = filtrerProduits(categorie);
            afficherProduits(produitsFiltres);
        });
    });
    
    // Gestion du formulaire de contact
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nom = document.getElementById('contact-nom').value;
            const email = document.getElementById('contact-email').value;
            const message = document.getElementById('contact-message').value;
            const reponseDiv = document.getElementById('contact-message-reponse');
            
            if (nom && email && message) {
                envoyerMessage(nom, email, message);
                reponseDiv.innerHTML = '<p style="color: green;">✅ Message envoyé avec succès !</p>';
                contactForm.reset();
                
                setTimeout(() => {
                    reponseDiv.innerHTML = '';
                }, 3000);
            } else {
                reponseDiv.innerHTML = '<p style="color: red;">❌ Veuillez remplir tous les champs.</p>';
            }
        });
    }
});