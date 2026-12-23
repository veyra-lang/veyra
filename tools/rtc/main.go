// An isolated WebRTC smoke test relay. No public bind, external peers,
// persistent configuration or stored credentials. Exits with its parent.
package main

import (
	"bufio"
	"fmt"
	"github.com/pion/turn/v4"
	"net"
	"os"
	"time"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	if !in.Scan() || len(in.Text()) < 32 {
		return
	}
	password := in.Text()
	conn, err := net.ListenPacket("udp4", "127.0.0.1:0")
	if err != nil {
		panic(err)
	}
	defer conn.Close()
	addr := net.IPv4(127, 0, 0, 1)
	server, err := turn.NewServer(turn.ServerConfig{
		Realm: "test.local",
		AuthHandler: func(user, realm string, remote net.Addr) ([]byte, bool) {
			if user != "test" || realm != "test.local" {
				return nil, false
			}
			return turn.GenerateAuthKey(user, realm, password), true
		},
		PacketConnConfigs: []turn.PacketConnConfig{{
			PacketConn:            conn,
			RelayAddressGenerator: &turn.RelayAddressGeneratorStatic{RelayAddress: addr, Address: "127.0.0.1"},
			PermissionHandler:     func(_ net.Addr, ip net.IP) bool { return ip.Equal(addr) },
		}},
	})
	if err != nil {
		panic(err)
	}
	defer server.Close()
	fmt.Println(conn.LocalAddr().(*net.UDPAddr).Port)
	quit := make(chan bool, 1)
	go func() { in.Scan(); quit <- true }()
	select {
	case <-quit:
	case <-time.After(60 * time.Second):
	}
}
