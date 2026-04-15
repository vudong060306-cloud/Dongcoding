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
        image: "/images/ao-khoac-1.jpg"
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
        image: "/images/quan-tay-1.jpg"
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
        image: "/images/so-mi-1.jpg"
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
        image: "/images/ao-polo-1.jpg"
    }
];

export async function GET(request, { params }) {
    const { id } = await params;
    const product = productList.find(p => p.id == id);
    if (!product) {
        return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json(product);
}
