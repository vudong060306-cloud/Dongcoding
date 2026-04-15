export async function GET(request, {params}) {
    // lay chi tiet user
      let userList = [
        {id: 1, name: "Nguyen Van A", email:"abc@gmail.com"},
        {id: 2, name: "Nguyen Van B", email:"bcc@gmail.com"},
        {id: 3, name: "Nguyen Van C", email:"ccc@gmail.com"},
    ];
    // lay id tu params
    const { id } = await params;
    const user = userList.find(u => u.id == id);
    return Response.json(user);
   
}

export async function PUT(request, {params}) {
    // cap nhat thong tin user
}

export async function DELETE(request, {params}) {
    // xoa user
}

export async function PATCH(request, {params}) {
    // cap nhat 1 phan thong tin user
}
