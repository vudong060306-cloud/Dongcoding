export async function GET(request) {
    let productList = [
        {
            id: 1,
            name: "Áo Khoác Bomber Nam",
            price: 890000,
            originalPrice: 1200000,
            badge: "SALE",
            category: "ao-khoac",
            slug: "ao-khoac-bomber-1",
            colors: ["Đen", "Xanh Navy"],
            sizes: ["S", "M", "L", "XL"],
            description: "Áo khoác bomber chất liệu ni cao cấp, phối cổ đặc trưng bomber, thiêu logo ngực tinh tế. Phù hợp mặc hàng ngày hoặc dạo phố.",
            image: "/images/aokhoaccobe.png"
        },
        {
            id: 2,
            name: "Quần Tây Slim Fit",
            price: 650000,
            originalPrice: 850000,
            badge: "HOT",
            category: "quan-tay",
            slug: "quan-tay-slim-1",
            colors: ["Đen", "Xám"],
            sizes: ["28", "29", "30", "31", "32"],
            description: "Quần tây slim fit, chất liệu vải cao cấp, thoải mái và lịch sự.",
            image: "/images/quanau1.png"
        },
        {
            id: 3,
            name: "Sơ Mi Oxford Trắng",
            price: 490000,
            category: "ao-so-mi",
            slug: "so-mi-oxford-1",
            colors: ["Trắng", "Xanh"],
            sizes: ["S", "M", "L", "XL"],
            description: "Sơ mi oxford trắng, chất liệu cotton thoáng mát.",
            image: "/images/aophonggiunhiet.png"
        },
        {
            id: 4,
            name: "Áo Polo Cotton",
            price: 380000,
            category: "ao-polo",
            slug: "ao-polo-1",
            colors: ["Đen", "Trắng", "Xanh"],
            sizes: ["S", "M", "L", "XL"],
            description: "Áo polo cotton, phong cách casual.",
            image: "/images/aopolo1.png"
        },
        {
            id: 5,
            name: "Áo Khoác Dù Chống Nước",
            price: 1090000,
            originalPrice: 1490000,
            badge: "SALE",
            category: "ao-khoac",
            slug: "ao-khoac-du-1",
            colors: ["Đen", "Xanh"],
            sizes: ["S", "M", "L", "XL"],
            description: "Áo khoác dù chống nước, lý tưởng cho mùa mưa.",
            image: "/images/aokhoacgio.png"
        },
        {
            id: 6,
            name: "Quần Jeans Regular",
            price: 590000,
            category: "quan-jeans",
            slug: "quan-jeans-1",
            colors: ["Xanh nhạt", "Xanh đậm", "Đen", "Xám"],
            sizes: ["28", "29", "30", "31", "32"],
            description: "Quần jeans regular fit, bền đẹp và thoải mái.",
            image: "/images/quanau1.png"
        },
        {
            id: 7,
            name: "Áo Thun Basic Uniqlo Style",
            price: 290000,
            category: "ao-thun",
            slug: "ao-thun-basic-1",
            colors: ["Trắng", "Đen", "Xanh", "Đỏ", "Vàng"],
            sizes: ["S", "M", "L", "XL"],
            description: "Áo thun basic, phong cách Uniqlo.",
            image: "/images/aobombernam.png"
        },
        {
            id: 8,
            name: "Bộ Vest Công Sở",
            price: 1890000,
            originalPrice: 2400000,
            badge: "NEW",
            category: "do-cong-so",
            slug: "bo-vest-1",
            colors: ["Đen", "Xanh"],
            sizes: ["S", "M", "L", "XL"],
            description: "Bộ vest công sở, chuyên nghiệp.",
            image: "/images/aobombernam2.jpg"
        }
    ];

    const searchParams = request.nextUrl.searchParams;

    // Filter by category
    if (searchParams.get("category") && searchParams.get("category") !== "all") {
        productList = productList.filter(product => product.category === searchParams.get("category"));
    }

    // Sort
    if (searchParams.get("sort")) {
        const sortParam = searchParams.get("sort");
        if (sortParam === "price_desc") {
            productList = productList.sort((a, b) => b.price - a.price);
        } else if (sortParam === "price_asc") {
            productList = productList.sort((a, b) => a.price - b.price);
        } else if (sortParam === "name") {
            productList = productList.sort((a, b) => a.name.localeCompare(b.name));
        }
    }

    return Response.json(productList);
}
