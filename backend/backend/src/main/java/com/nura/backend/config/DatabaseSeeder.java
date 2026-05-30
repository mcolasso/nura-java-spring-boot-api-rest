package com.nura.backend.config;

import com.nura.backend.models.Admin;
import com.nura.backend.models.Produto;
import com.nura.backend.repository.AdminRepository;
import com.nura.backend.repository.ProdutoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final ProdutoRepository produtoRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public DatabaseSeeder(AdminRepository adminRepository, 
                          ProdutoRepository produtoRepository, 
                          BCryptPasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.produtoRepository = produtoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Admin
        if (adminRepository.count() == 0) {
            Admin admin = Admin.builder()
                    .nome("Administrador Nura")
                    .email("admin@nura.com")
                    .senha(passwordEncoder.encode("admin")) // Default password is 'admin'
                    .build();
            adminRepository.save(admin);
        }

        // 2. Seed Products (matching original SQL values)
        if (produtoRepository.count() == 0) {
            List<Produto> defaultProducts = Arrays.asList(
                Produto.builder().nome("Bowl Verde Vitality").descricao("Mix de folhas frescas, abacate, quinoa e grão de bico.").preco(32.90).img("https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500").tag("Bowls").alergias(Collections.emptyList()).restricoes(Collections.emptyList()).estoque(15).build(),
                Produto.builder().nome("Poke de Salmão Defumado").descricao("Salmão fresco, arroz gohan, manga, sunomono e molho tarê.").preco(45.00).img("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500").tag("Bowls").alergias(Arrays.asList("frutos_mar", "soja")).restricoes(Arrays.asList("vegano", "vegetariano", "celiaco")).estoque(15).build(),
                Produto.builder().nome("Bowl Proteico de Tofu").descricao("Tofu marinado no shoyu, edamame, cogumelos salteados e arroz integral.").preco(34.50).img("https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=500").tag("Bowls").alergias(Arrays.asList("soja")).restricoes(Arrays.asList("celiaco")).estoque(15).build(),
                Produto.builder().nome("Mix Grelhado do Chef").descricao("Cubos de frango orgânico, batata doce, brócolis e ovo cozido.").preco(38.00).img("https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=500").tag("Bowls").alergias(Arrays.asList("ovo")).restricoes(Arrays.asList("vegano", "vegetariano")).estoque(15).build(),
                Produto.builder().nome("Salada Caesar Clássica").descricao("Alface romana, croutons, queijo parmesão e autêntico molho caesar.").preco(30.00).img("https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500").tag("Saladas").alergias(Arrays.asList("ovo", "soja")).restricoes(Arrays.asList("vegano", "vegetariano", "intolerancia_lactose", "celiaco")).estoque(15).build(),
                Produto.builder().nome("Salada Thai com Camarões").descricao("Camarões grelhados, cenoura ralada, castanha-de-caju e molho sweet chili.").preco(42.50).img("https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=500").tag("Saladas").alergias(Arrays.asList("frutos_mar", "amendoim")).restricoes(Arrays.asList("vegano", "vegetariano")).estoque(15).build(),
                Produto.builder().nome("Salada Color Nura").descricao("Tomate cereja, pepino, rabanete, repolho roxo e sementes de abóbora.").preco(28.50).img("https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500").tag("Saladas").alergias(Collections.emptyList()).restricoes(Collections.emptyList()).estoque(15).build(),
                Produto.builder().nome("Wrap Leve de Frango").descricao("Frango magro grelhado, cream cheese verde na tortilha de trigo.").preco(24.90).img("https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500").tag("Wraps").alergias(Collections.emptyList()).restricoes(Arrays.asList("vegano", "vegetariano", "intolerancia_lactose", "celiaco")).estoque(15).build(),
                Produto.builder().nome("Wrap Doce de Amendoim").descricao("Massa integral, fatias de maçã, canela e pasta de amendoim caseira.").preco(22.90).img("https://www.receitasnestle.com.br/sites/default/files/styles/recipe_detail_desktop_new/public/srh_recipes/bca8119743e8c9eb43c7c78fb6bf36e0.webp?itok=VPZxIonw").tag("Wraps").alergias(Arrays.asList("amendoim")).restricoes(Arrays.asList("celiaco")).estoque(15).build(),
                Produto.builder().nome("Smoothie Antioxidante").descricao("Maçã verde, abacaxi, couve, hortelã e um toque de limão.").preco(18.00).img("https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=500").tag("Sucos").alergias(Collections.emptyList()).restricoes(Collections.emptyList()).estoque(15).build(),
                Produto.builder().nome("Limonada Suíça Fit").descricao("Limão galego original batido em clara de ovo (espuma) e bastante gelo.").preco(14.00).img("https://img.freepik.com/fotos-gratis/fatias-de-frutas-perto-de-copo-de-bebida-com-gelo-e-ervas-na-mesa_23-2148107706.jpg?semt=ais_hybrid&w=740&q=80").tag("Sucos").alergias(Arrays.asList("ovo")).restricoes(Arrays.asList("vegano")).estoque(15).build(),
                Produto.builder().nome("Salada Mediterrânea").descricao("Grão de bico, rúcula, lascas de queijo feta, azeitonas e molho balsâmico.").preco(31.00).img("https://images.unsplash.com/photo-1551248429-40975aa4de74?w=500").tag("Saladas").alergias(Collections.emptyList()).restricoes(Arrays.asList("vegano", "intolerancia_lactose")).estoque(15).build(),
                Produto.builder().nome("Suco Sunshine Natural").descricao("Mistura imbatível de suco de cenoura, laranja e um leve toque de gengibre.").preco(15.50).img("https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500").tag("Sucos").alergias(Collections.emptyList()).restricoes(Collections.emptyList()).estoque(15).build(),
                Produto.builder().nome("Bowl de Frango Teriyaki").descricao("Frango ao molho teriyaki natural, edamame, gergelim e cenoura.").preco(35.50).img("https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500").tag("Bowls").alergias(Arrays.asList("soja")).restricoes(Arrays.asList("vegano", "vegetariano", "celiaco")).estoque(15).build(),
                Produto.builder().nome("Salada Caprese Tostada").descricao("Mussarela de búfala fresca, tomates adocicados ao azeite e manjericão.").preco(33.00).img("https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?w=500").tag("Saladas").alergias(Collections.emptyList()).restricoes(Arrays.asList("vegano", "intolerancia_lactose")).estoque(15).build(),
                Produto.builder().nome("Suco Verde Metrópole").descricao("Aipo puro, pepino congelado, maçã verde importada e couve.").preco(17.50).img("https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500").tag("Sucos").alergias(Collections.emptyList()).restricoes(Collections.emptyList()).estoque(15).build(),
                Produto.builder().nome("Sanduíche Caprese no Pão Sírio").descricao("Pão sírio levemente tostado recheado com mussarela de búfala, rúcula e tomate.").preco(26.90).img("https://images.unsplash.com/photo-1619096252214-ef06c45683e3?w=500").tag("Wraps").alergias(Collections.emptyList()).restricoes(Arrays.asList("vegano", "intolerancia_lactose", "celiaco")).estoque(15).build()
            );
            produtoRepository.saveAll(defaultProducts);
        }
    }
}
