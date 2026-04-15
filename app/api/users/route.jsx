export function GET() {
    // lay danh sach id
    let userList = [
        {id: 1, name: "Nguyen Van A", email:"abc@gmail.com"},
        {id: 2, name: "Nguyen Van B", email:"bcc@gmail.com"},
        {id: 3, name: "Nguyen Van C", email:"ccc@gmail.com"},
    ];
    return Response(JSON(userList));   
}
export function POST(request) {
    // them moi 1 id async
}
