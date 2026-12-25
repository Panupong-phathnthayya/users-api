export function validateUser(data) {
  const { firstname, lastname, username, password } = data;

  if (!firstname || !lastname || !username || !password) {
    return "กรุณากรอกข้อมูลให้ครบ";
  }

  return null;
}