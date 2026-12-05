/* Ressources officielles BANAV FOOD — à compléter avec les vrais fichiers.
 * Tant qu'un champ est vide, la vidéo affiche un emplacement neutre (monochrome, libellé « à fournir »),
 * jamais une image inventée.
 *
 * Photos : PNG détouré (fond transparent) idéalement, sinon JPEG ; 1500 px minimum.
 * Pizza boisée : photo VUE DE DESSUS, pizza entière, centrée (elle est plaquée sur le disque 3D).
 */
window.BF_MARQUE = {
  nom: 'BANAV FOOD',
  snapchat: 'banavfood06',
  logo: null, // ex. 'assets/logo/logo-banav-food.png'
  // Couleurs provisoires (braise & or) : à remplacer par celles du logo officiel.
  couleurs: {accent: '#ff6a2b', or: '#f5b841', creme: '#fff4e6', fond: '#0b0806'},
  pizzaBoisee: {nom: 'Pizza boisée', photo: null}, // ex. 'assets/produits/pizza-boisee.jpg'
  // Produits réels de la carte : {nom, photo, lyonnais: bool, nouveau: bool}
  produits: [],
};
