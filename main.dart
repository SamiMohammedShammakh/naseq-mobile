import 'dart:convert';
import 'package:flutter/material.dart';

// JSON simülasyonu
const data = '''[
{"name":"Kablosuz Kulaklık","category":"Elektronik","price":1250,"desc":"Gürültü engelleyici kulaklık."},
{"name":"Akıllı Saat","category":"Elektronik","price":3400,"desc":"Adım ve nabız takibi."},
{"name":"Tişört","category":"Giyim","price":250,"desc":"Pamuklu basic tişört."},
{"name":"Kot Pantolon","category":"Giyim","price":750,"desc":"Düz kesim kot."},
{"name":"Roman","category":"Kitap","price":120,"desc":"Sürükleyici bir hikâye."},
{"name":"Kahve Makinesi","category":"Ev","price":2100,"desc":"Filtre kahve makinesi."}]''';

class Product {
  final String name, category, desc;
  final int price;
  Product.fromJson(Map<String, dynamic> j)
      : name = j['name'], category = j['category'], desc = j['desc'], price = j['price'];
}

final products = (jsonDecode(data) as List).map((e) => Product.fromJson(e)).toList();
final cart = ValueNotifier<List<Product>>([]);
const icons = {'Elektronik': Icons.headphones, 'Giyim': Icons.checkroom, 'Kitap': Icons.book, 'Ev': Icons.coffee_maker};

void main() => runApp(MaterialApp(
    title: 'Mini Katalog',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(colorSchemeSeed: Colors.indigo),
    home: const HomePage()));

void open(BuildContext c, Widget page) => Navigator.push(c, MaterialPageRoute(builder: (_) => page));

Widget cartButton(BuildContext c) => ValueListenableBuilder<List<Product>>(
    valueListenable: cart,
    builder: (_, items, __) => IconButton(
        onPressed: () => open(c, const CartPage()),
        icon: Badge(label: Text('${items.length}'), child: const Icon(Icons.shopping_cart))));

class HomePage extends StatelessWidget {
  const HomePage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Ana Sayfa'), actions: [cartButton(context)]),
        body: ListView(padding: const EdgeInsets.all(16), children: [
          Text('Mini Katalog’a hoş geldiniz', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 16),
          for (final c in icons.keys)
            Card(child: ListTile(leading: Icon(icons[c]), title: Text(c), trailing: const Icon(Icons.chevron_right),
                onTap: () => open(context, ListPage(initial: c)))),
          const SizedBox(height: 16),
          FilledButton(onPressed: () => open(context, const ListPage()), child: const Text('Tüm Ürünler')),
        ]),
      );
}

class ListPage extends StatefulWidget {
  final String initial;
  const ListPage({super.key, this.initial = 'Tümü'});
  @override
  State<ListPage> createState() => _ListPageState();
}

class _ListPageState extends State<ListPage> {
  late String category = widget.initial;
  String query = '';
  @override
  Widget build(BuildContext context) {
    final list = products.where((p) =>
        (category == 'Tümü' || p.category == category) && p.name.toLowerCase().contains(query.toLowerCase())).toList();
    return Scaffold(
      appBar: AppBar(title: const Text('Ürün Listesi'), actions: [cartButton(context)]),
      body: Column(children: [
        Padding(padding: const EdgeInsets.all(12), child: TextField(
            decoration: const InputDecoration(hintText: 'Ürün ara', prefixIcon: Icon(Icons.search), border: OutlineInputBorder()),
            onChanged: (v) => setState(() => query = v))),
        Wrap(spacing: 8, children: [
          for (final c in ['Tümü', ...icons.keys])
            ChoiceChip(label: Text(c), selected: c == category, onSelected: (_) => setState(() => category = c)),
        ]),
        Expanded(child: list.isEmpty
            ? const Center(child: Text('Ürün bulunamadı'))
            : GridView.count(crossAxisCount: 2, padding: const EdgeInsets.all(8), children: [
                for (final p in list)
                  Card(child: InkWell(onTap: () => open(context, DetailPage(p)),
                      child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                        Icon(icons[p.category], size: 56),
                        const SizedBox(height: 8),
                        Text(p.name, textAlign: TextAlign.center),
                        Text('${p.price} TL', style: const TextStyle(fontWeight: FontWeight.bold)),
                      ]))),
              ])),
      ]),
    );
  }
}

class DetailPage extends StatelessWidget {
  final Product p;
  const DetailPage(this.p, {super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Ürün Detayı'), actions: [cartButton(context)]),
        body: ListView(padding: const EdgeInsets.all(24), children: [
          Icon(icons[p.category], size: 160),
          Text(p.name, style: Theme.of(context).textTheme.headlineMedium),
          Text(p.category),
          const SizedBox(height: 12),
          Text(p.desc),
          const SizedBox(height: 12),
          Text('${p.price} TL', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 24),
          FilledButton(onPressed: () => cart.value = [...cart.value, p], child: const Text('Sepete Ekle')),
        ]),
      );
}

class CartPage extends StatelessWidget {
  const CartPage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Sepet')),
        body: ValueListenableBuilder<List<Product>>(
            valueListenable: cart,
            builder: (_, items, __) => ListView(children: [
                  for (var i = 0; i < items.length; i++)
                    ListTile(title: Text(items[i].name), subtitle: Text('${items[i].price} TL'),
                        trailing: IconButton(icon: const Icon(Icons.delete), onPressed: () => cart.value = [...items]..removeAt(i))),
                  ListTile(title: Text('Toplam: ${items.fold<int>(0, (s, p) => s + p.price)} TL')),
                ])),
      );
}
