/* Ressources officielles BANAV FOOD (fournies par le client le 06/12/2026) :
 * logo et photos produits extraits de la carte officielle (sans prix), pizza boisée = photo réelle redressée.
 * Préparation : scripts/preparer_images.py */
window.BF_MARQUE = {
  nom: 'BANAV FOOD',
  snapchat: 'banavfood06',
  logo: 'assets/logo/logo-banav-food-carre.png', // avatar Snapchat (carré)
  logoPrincipal: 'assets/logo/logo-banav-food.png',
  // couleurs relevées sur le logo : rouge casquette, jaune lion ; or et crème pour la mise en scène
  couleurs: {accent: '#e3262b', or: '#f5b841', creme: '#fff4e6', fond: '#0b0806'},
  pizzaBoisee: {nom: 'Pizza boisée', photo: 'assets/produits/pizza-boisee.jpg'},
  produits: [
    {nom: 'Tacos', photo: 'assets/produits/french-tacos.jpg', lyonnais: true, nouveau: false},
    {nom: 'Viandes au choix', photo: 'assets/produits/tacos-viandes.jpg', lyonnais: true, nouveau: false},
    {nom: 'Pizza boisée', photo: 'assets/produits/pizza-boisee-carte.jpg', lyonnais: true, nouveau: false},
    {nom: "Smash L'Américain", photo: 'assets/produits/smash-americain.jpg', lyonnais: false, nouveau: true},
    {nom: 'Smash Honey', photo: 'assets/produits/smash-honey.jpg', lyonnais: false, nouveau: true},
    {nom: 'Smash Double', photo: 'assets/produits/smash-double.jpg', lyonnais: false, nouveau: true},
    {nom: 'Smash Classic', photo: 'assets/produits/smash-classic.jpg', lyonnais: false, nouveau: false},
  ],
};
